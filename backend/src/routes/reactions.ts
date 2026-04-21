import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
router.post("/", authMiddleware, commentsController.toggleReaction);

export default router;
