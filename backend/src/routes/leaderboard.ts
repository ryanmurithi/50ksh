import { Router } from "express";
import * as leaderboardController from "../controllers/leaderboard.controller.js";

const router = Router();

router.get("/", leaderboardController.byPoints);
router.get("/accuracy", leaderboardController.byAccuracy);
router.get("/streak", leaderboardController.byStreak);

export default router;
