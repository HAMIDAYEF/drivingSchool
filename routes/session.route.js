import express from "express";
import {
  getAllSessionsController,
  getSessionByIdController,
  getSessionsByInstructorController,

  createSessionController,
  updateSessionController,
  deleteSessionController,
} from "../controllers/session.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

// Routes publiques ou protégées selon tes besoins
router.get("/", authMiddleware, getAllSessionsController);

router.get("/:id", authMiddleware, getSessionByIdController);
router.get("/instructor/:instructorId", authMiddleware, getSessionsByInstructorController);

router.post("/", authMiddleware, createSessionController);
router.put("/:id", authMiddleware, updateSessionController);
router.delete("/:id", authMiddleware, deleteSessionController);

export default router;