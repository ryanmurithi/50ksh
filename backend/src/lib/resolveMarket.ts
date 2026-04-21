import { prisma } from "./prisma.js";

export async function resolveMarketAndDistributePoints(
  marketId: string,
  result: "YES" | "NO"
) {
  const market = await prisma.market.findUnique({
    where: { id: marketId },
    include: { predictions: true },
  });
  if (!market) throw new Error("Market not found");
  const totalPool = market.yesPoints + market.noPoints;
  const winningPredictions = market.predictions.filter(
    (p) => p.prediction === result
  );
  const totalWinningPoints = winningPredictions.reduce(
    (sum, p) => sum + p.pointsStaked,
    0
  );

  await prisma.$transaction(async (tx) => {
    await tx.market.update({
      where: { id: marketId },
      data: { status: "RESOLVED", result },
    });

    for (const pred of winningPredictions) {
      const payout =
        totalWinningPoints > 0
          ? Math.round(
              (pred.pointsStaked / totalWinningPoints) * totalPool
            )
          : pred.pointsStaked;
      await tx.user.update({
        where: { id: pred.userId },
        data: { points: { increment: payout } },
      });
    }

    const allUserIds = [...new Set(market.predictions.map((p) => p.userId))];
    for (const userId of allUserIds) {
      const userPreds = market.predictions.filter((p) => p.userId === userId);
      const won = userPreds.some((p) => p.prediction === result);
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { streak: true },
      });
      if (!user) continue;

      const resolvedPreds = await tx.prediction.findMany({
        where: { userId, market: { status: "RESOLVED" } },
        include: { market: { select: { result: true } } },
      });
      const correctCount = resolvedPreds.filter(
        (p) => p.market.result === p.prediction
      ).length;
      const newAccuracy =
        resolvedPreds.length > 0
          ? (correctCount / resolvedPreds.length) * 100
          : 0;
      const newStreak = won ? user.streak + 1 : 0;
      await tx.user.update({
        where: { id: userId },
        data: { accuracy: newAccuracy, streak: newStreak },
      });
    }
  });
}
