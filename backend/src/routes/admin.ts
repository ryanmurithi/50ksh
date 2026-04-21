import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import { authMiddleware } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";

const router = Router();
router.use(authMiddleware, adminOnly);

router.get("/users", adminController.listUsers);
router.patch("/users/:id/ban", adminController.banUser);
router.get("/markets", adminController.adminListMarkets);
router.get("/stats", adminController.adminStats);

export default router;
