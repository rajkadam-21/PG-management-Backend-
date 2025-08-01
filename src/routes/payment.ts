import express from 'express';
import {
  getPayments,
  getPayment,
  createPayment,
  updatePayment,
  deletePayment,
} from '../controllers/payment';
import { protect, authorize } from '../middleware/auth';

const paymentRoutes = express.Router();

paymentRoutes
  .route('/')
  .get(protect, getPayments)
  .post(protect, authorize('tenant', 'pg-owner', 'admin'), createPayment);

paymentRoutes
  .route('/:id')
  .get(protect, getPayment)
  .put(protect, authorize('pg-owner', 'admin'), updatePayment)
  .delete(protect, authorize('pg-owner', 'admin'), deletePayment);

export default paymentRoutes;