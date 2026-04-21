import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const createCommentSchema = z.object({
  marketId: z.string().cuid(),
  content: z.string().min(1).max(5000),
  imageUrl: z.string().url().optional().nullable(),
  parentId: z.string().cuid().optional().nullable(),
});

const reactionSchema = z.object({
  commentId: z.string().cuid(),
  reactionType: z.enum(["🔥", "😂", "🎯", "💀", "👀"]),
});

export async function getComments(req: Request, res: Response) {
  const { marketId } = req.params;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const where = { marketId, parentId: null };
  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, username: true } },
        _count: { select: { reactions: true } },
        reactions: true,
        replies: {
          include: {
            user: { select: { id: true, username: true } },
            _count: { select: { reactions: true } },
            reactions: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    prisma.comment.count({ where }),
  ]);

  res.json({
    comments,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
}

export async function createComment(
  req: Request & { user?: { userId: string } },
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  const parsed = createCommentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten().fieldErrors });
  }
  const { marketId, content, imageUrl, parentId } = parsed.data;

  const market = await prisma.market.findUnique({ where: { id: marketId } });
  if (!market) {
    return res.status(404).json({ error: "Market not found" });
  }
  if (parentId) {
    const parent = await prisma.comment.findFirst({
      where: { id: parentId, marketId },
    });
    if (!parent) {
      return res.status(400).json({ error: "Parent comment not found" });
    }
  }

  const comment = await prisma.comment.create({
    data: {
      marketId,
      userId: req.user.userId,
      content,
      imageUrl: imageUrl ?? undefined,
      parentId: parentId ?? undefined,
    },
    include: {
      user: { select: { id: true, username: true } },
    },
  });
  res.status(201).json(comment);
}

export async function deleteComment(
  req: Request & { user?: { userId: string; role: string } },
  res: Response
) {
  const { id } = req.params;
  const comment = await prisma.comment.findUnique({ where: { id } });
  if (!comment) {
    return res.status(404).json({ error: "Comment not found" });
  }
  const isAdmin = req.user?.role === "ADMIN";
  const isOwner = req.user?.userId === comment.userId;
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ error: "Not allowed to delete this comment" });
  }
  await prisma.comment.delete({ where: { id } });
  res.status(204).send();
}

export async function toggleReaction(
  req: Request & { user?: { userId: string } },
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  const parsed = reactionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid reaction" });
  }
  const { commentId, reactionType } = parsed.data;

  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    return res.status(404).json({ error: "Comment not found" });
  }

  const existing = await prisma.reaction.findUnique({
    where: {
      commentId_userId_reactionType: {
        commentId,
        userId: req.user.userId,
        reactionType,
      },
    },
  });

  if (existing) {
    await prisma.reaction.delete({
      where: { id: existing.id },
    });
    return res.json({ action: "removed", reactionType });
  }

  await prisma.reaction.create({
    data: {
      commentId,
      userId: req.user.userId,
      reactionType,
    },
  });
  return res.json({ action: "added", reactionType });
}
