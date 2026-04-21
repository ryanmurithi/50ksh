import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function byPoints(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { banned: false },
    orderBy: { points: "desc" },
    take: 50,
    select: {
      id: true,
      username: true,
      points: true,
      accuracy: true,
      streak: true,
    },
  });
  res.json(users.map((u, i) => ({ rank: i + 1, ...u })));
}

export async function byAccuracy(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { banned: false },
    orderBy: { accuracy: "desc" },
    take: 50,
    select: {
      id: true,
      username: true,
      points: true,
      accuracy: true,
      streak: true,
    },
  });
  res.json(users.map((u, i) => ({ rank: i + 1, ...u })));
}

export async function byStreak(_req: Request, res: Response) {
  const users = await prisma.user.findMany({
    where: { banned: false },
    orderBy: { streak: "desc" },
    take: 50,
    select: {
      id: true,
      username: true,
      points: true,
      accuracy: true,
      streak: true,
    },
  });
  res.json(users.map((u, i) => ({ rank: i + 1, ...u })));
}
