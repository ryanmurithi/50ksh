import { Router } from "express";
import * as predictionsController from "../controllers/predictions.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";

const router = Router();
const placeLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: "Too many predictions" },
});

router.post("/", authMiddleware, placeLimit, predictionsController.placePrediction);
router.get("/me", authMiddleware, predictionsController.myPredictions);
router.get("/:marketId", predictionsController.marketPredictions);

export default router;
