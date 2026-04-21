import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { getSocketIO } from "../lib/socket.js";
import { calculateProbability } from "../lib/probability.js";

const MIN_STAKE = 10;

const placePredictionSchema = z.object({
  marketId: z.string().cuid(),
  prediction: z.enum(["YES", "NO"]),
  pointsStaked: z.number().int().min(MIN_STAKE),
});

export async function placePrediction(
  req: Request & { user?: { userId: string } },
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  const parsed = placePredictionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const { marketId, prediction, pointsStaked } = parsed.data;

  const [market, user] = await Promise.all([
    prisma.market.findUnique({ where: { id: marketId } }),
    prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { points: true },
    }),
  ]);

  if (!market) {
    return res.status(404).json({ error: "Market not found" });
  }
  if (market.status !== "OPEN") {
    return res.status(400).json({ error: "Market is not open for predictions" });
  }
  if (new Date() > market.closeDate) {
    return res.status(400).json({ error: "Market has closed" });
  }
  if (!user || user.points < pointsStaked) {
    return res.status(400).json({ error: "Insufficient points" });
  }

  const existing = await prisma.prediction.findUnique({
    where: {
      userId_marketId: { userId: req.user.userId, marketId },
    },
  });
  if (existing) {
    return res.status(400).json({ error: "You already predicted on this market" });
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: req.user!.userId },
      data: { points: { decrement: pointsStaked } },
    });
    const pred = await tx.prediction.create({
      data: {
        userId: req.user!.userId,
        marketId,
        prediction,
        pointsStaked,
      },
    });
    const [updatedMarket] = await Promise.all([
      tx.market.update({
        where: { id: marketId },
        data:
          prediction === "YES"
            ? { yesPoints: { increment: pointsStaked } }
            : { noPoints: { increment: pointsStaked } },
      }),
      tx.user.findUnique({
        where: { id: req.user!.userId },
        select: { points: true },
      }),
    ]);
    return { pred, market: updatedMarket, userPoints: (await tx.user.findUnique({ where: { id: req.user!.userId }, select: { points: true } }))!.points };
  });

  const prob = calculateProbability(result.market.yesPoints, result.market.noPoints);
  const io = getSocketIO();
  if (io) {
    io.to(`market:${marketId}`).emit("probability", {
      yesPoints: result.market.yesPoints,
      noPoints: result.market.noPoints,
      yes: prob.yes,
      no: prob.no,
    });
  }

  res.status(201).json({
    prediction: result.pred,
    probability: prob,
    userPoints: result.userPoints,
  });
}

export async function myPredictions(
  req: Request & { user?: { userId: string } },
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const [predictions, total] = await Promise.all([
    prisma.prediction.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        market: {
          select: {
            id: true,
            title: true,
            status: true,
            result: true,
            closeDate: true,
          },
        },
      },
    }),
    prisma.prediction.count({ where: { userId: req.user.userId } }),
  ]);

  res.json({
    predictions,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function marketPredictions(req: Request, res: Response) {
  const { marketId } = req.params;
  const predictions = await prisma.prediction.findMany({
    where: { marketId },
    include: {
      user: {
        select: { id: true, username: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(predictions);
}
