import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller.js';
import authMiddleware from "../middlewares/auth.middleware.js";


const router = Router();

// GET /records/payment
router.get('/', authMiddleware, PaymentController.list);

// GET /records/payment/:id
router.get('/:id', authMiddleware,  PaymentController.getById);

// POST /records/payment
router.post('/', authMiddleware,  PaymentController.create);

// PUT /records/payment/:id
router.put('/:id', authMiddleware , PaymentController.update);

// DELETE /records/payment/:id
router.delete('/:id', authMiddleware , PaymentController.remove);

export default router;