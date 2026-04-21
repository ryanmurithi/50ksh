import { Request, Response, NextFunction } from "express";

export function adminOnly(
  req: Request & { user?: { role: string } },
  res: Response,
  next: NextFunction
) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}
