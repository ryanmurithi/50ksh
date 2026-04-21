import { Router } from "express";
import * as usersController from "../controllers/users.controller.js";

const router = Router();

router.get("/:username", usersController.getByUsername);
router.get("/:username/predictions", usersController.getPredictionsByUsername);

export default router;
