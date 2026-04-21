import { Router } from "express";
import * as commentsController from "../controllers/comments.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";

const router = Router();
const postLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: "Too many comments" },
});

router.get("/:marketId", commentsController.getComments);
router.post("/", authMiddleware, postLimit, commentsController.createComment);
router.delete("/:id", authMiddleware, commentsController.deleteComment);

export default router;
