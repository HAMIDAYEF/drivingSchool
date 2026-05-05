// FILE: instructorplanning.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";

import IPlanningController from "../controllers/iplanning.controller.js";

const router = express.Router();

// Test route
router.get("/test", (req, res) => res.send("INSTRUCTOR PLANNING ROUTE WORKS"));

// GET all schedules (for "Tous les moniteurs")
router.get("/", authMiddleware, IPlanningController.getAll);

// GET schedules for one specific instructor
router.get("/:instructorId", authMiddleware, IPlanningController.getByInstructor);

// CREATE a new schedule (time slot)
router.post("/", authMiddleware, IPlanningController.create);

// UPDATE a schedule
router.put("/:id", authMiddleware, IPlanningController.update);

// DELETE a schedule
router.delete("/:id", authMiddleware, IPlanningController.remove);

export default router;