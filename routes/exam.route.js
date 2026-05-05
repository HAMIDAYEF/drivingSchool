// FILE: exam.route.js
import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import ExamController from "../controllers/exam.controller.js";   // ← Default import

const router = express.Router();

router.get("/test", (req, res) => {
  res.send("EXAM ROUTE WORKS");
});

// Only authMiddleware — no role-based authorization
router.get("/", authMiddleware, ExamController.list);
router.get("/:id", authMiddleware, ExamController.getById);

router.post("/", authMiddleware, ExamController.create);
router.put("/:id", authMiddleware, ExamController.update);
router.delete("/:id", authMiddleware, ExamController.remove);

export default router;