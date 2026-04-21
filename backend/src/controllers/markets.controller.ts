import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { calculateProbability } from "../lib/probability.js";
import { resolveMarketAndDistributePoints } from "../lib/resolveMarket.js";

const createMarketSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().min(1),
  category: z.string().min(1),
  closeDate: z.string().datetime(),
  resolutionSource: z.string().min(1),
});

const updateMarketSchema = createMarketSchema.partial();

const resolveSchema = z.object({ result: z.enum(["YES", "NO"]) });

export async function listMarkets(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const category = req.query.category as string | undefined;
  const search = (req.query.search as string)?.trim();

  const where: { status?: string; category?: string; title?: object } = {
    status: "OPEN",
  };
  if (category) where.category = category;
  if (search) {
    where.title = { contains: search, mode: "insensitive" };
  }

  const [markets, total] = await Promise.all([
    prisma.market.findMany({
      where,
      orderBy: [{ yesPoints: "desc" }, { noPoints: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: { select: { predictions: true, comments: true } },
      },
    }),
    prisma.market.count({ where }),
  ]);

  const withProbability = markets.map((m) => {
    const prob = calculateProbability(m.yesPoints, m.noPoints);
    return {
      ...m,
      probability: prob,
      predictorCount: m._count.predictions,
      commentCount: m._count.comments,
    };
  });

  res.json({
    markets: withProbability,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function trendingMarkets(_req: Request, res: Response) {
  const markets = await prisma.market.findMany({
    where: { status: "OPEN" },
    orderBy: [{ yesPoints: "desc" }, { noPoints: "desc" }],
    take: 10,
    include: {
      _count: { select: { predictions: true, comments: true } },
    },
  });

  const withProbability = markets.map((m) => {
    const prob = calculateProbability(m.yesPoints, m.noPoints);
    return {
      ...m,
      probability: prob,
      predictorCount: m._count.predictions,
      commentCount: m._count.comments,
    };
  });

  res.json(withProbability);
}

export async function getMarket(req: Request, res: Response) {
  const { id } = req.params;
  const market = await prisma.market.findUnique({
    where: { id },
    include: {
      _count: { select: { predictions: true, comments: true } },
    },
  });

  if (!market) {
    return res.status(404).json({ error: "Market not found" });
  }

  const prob = calculateProbability(market.yesPoints, market.noPoints);
  res.json({
    ...market,
    probability: prob,
    predictorCount: market._count.predictions,
    commentCount: market._count.comments,
  });
}

export async function createMarket(
  req: Request,
  res: Response
) {
  const parsed = createMarketSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const data = parsed.data;
  const market = await prisma.market.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      closeDate: new Date(data.closeDate),
      resolutionSource: data.resolutionSource,
    },
  });
  res.status(201).json(market);
}

export async function updateMarket(req: Request, res: Response) {
  const { id } = req.params;
  const parsed = updateMarketSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const data = parsed.data as Record<string, unknown>;
  if (data.closeDate) data.closeDate = new Date(data.closeDate as string);
  const market = await prisma.market.update({
    where: { id },
    data,
  });
  res.json(market);
}

export async function resolveMarket(req: Request, res: Response) {
  const { id } = req.params;
  const parsed = resolveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "result must be YES or NO" });
  }
  const market = await prisma.market.findUnique({ where: { id } });
  if (!market) return res.status(404).json({ error: "Market not found" });
  if (market.status !== "OPEN") {
    return res.status(400).json({ error: "Market already resolved or closed" });
  }
  const result = parsed.data.result;
  await resolveMarketAndDistributePoints(id, result);
  const updated = await prisma.market.findUnique({ where: { id } });
  res.json(updated);
}

export async function deleteMarket(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.market.delete({ where: { id } });
  res.status(204).send();
}
