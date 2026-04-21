import { Router } from "express";
import * as marketsController from "../controllers/markets.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";
import rateLimit from "express-rate-limit";

const router = Router();
const createLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: "Too many requests" },
});

router.get("/", marketsController.listMarkets);
router.get("/trending", marketsController.trendingMarkets);
router.get("/:id", marketsController.getMarket);
router.post("/", authMiddleware, adminOnly, createLimit, marketsController.createMarket);
router.patch("/:id", authMiddleware, adminOnly, marketsController.updateMarket);
router.post("/:id/resolve", authMiddleware, adminOnly, marketsController.resolveMarket);
router.delete("/:id", authMiddleware, adminOnly, marketsController.deleteMarket);

export default router;
