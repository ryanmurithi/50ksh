import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export async function listUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      username: true,
      email: true,
      points: true,
      role: true,
      banned: true,
      createdAt: true,
    },
  });
  res.json(users);
}

const banSchema = z.object({ banned: z.boolean() });

export async function banUser(req: Request, res: Response) {
  const { id } = req.params;
  const parsed = banSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "banned must be boolean" });
  }
  const user = await prisma.user.update({
    where: { id },
    data: { banned: parsed.data.banned },
  });
  res.json(user);
}

export async function adminListMarkets(_req: Request, res: Response) {
  const markets = await prisma.market.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { predictions: true, comments: true } },
    },
  });
  res.json(markets);
}

export async function adminStats(_req: Request, res: Response) {
  const [userCount, marketCount, openMarkets, totalPredictions] =
    await Promise.all([
      prisma.user.count(),
      prisma.market.count(),
      prisma.market.count({ where: { status: "OPEN" } }),
      prisma.prediction.count(),
    ]);
  res.json({
    userCount,
    marketCount,
    openMarkets,
    totalPredictions,
  });
}

