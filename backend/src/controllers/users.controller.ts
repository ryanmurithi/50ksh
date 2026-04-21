import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function getByUsername(req: Request, res: Response) {
  const { username } = req.params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      points: true,
      accuracy: true,
      streak: true,
      createdAt: true,
      _count: { select: { predictions: true } },
    },
  });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({
    id: user.id,
    username: user.username,
    points: user.points,
    accuracy: user.accuracy,
    streak: user.streak,
    createdAt: user.createdAt,
    predictionCount: user._count.predictions,
  });
}

export async function getPredictionsByUsername(req: Request, res: Response) {
  const { username } = req.params;
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  const predictions = await prisma.prediction.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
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
  });
  res.json(predictions);
}
