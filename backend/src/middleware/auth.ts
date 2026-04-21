import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export interface AuthPayload {
  userId: string;
  email: string;
}

export async function authMiddleware(
  req: Request & { user?: AuthPayload & { role: string; banned: boolean } },
  res: Response,
  next: NextFunction
) {
  const token =
    req.cookies?.token ||
    req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as AuthPayload & { role: string; banned: boolean };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, banned: true },
    });

    if (!user || user.banned) {
      return res.status(401).json({ error: "Invalid or banned account" });
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      banned: user.banned,
    };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export function optionalAuth(
  req: Request & { user?: AuthPayload & { role: string; banned: boolean } },
  res: Response,
  next: NextFunction
) {
  const token =
    req.cookies?.token ||
    req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err, decoded) => {
    if (!err && decoded) {
      req.user = decoded as AuthPayload & { role: string; banned: boolean };
    }
    next();
  });
}
