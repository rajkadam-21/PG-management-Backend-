import express from 'express';
import {
  getTenants,
  getTenant,
  createTenant,
  updateTenant,
  deleteTenant,
} from '../controllers/tenant';
import { protect, authorize } from '../middleware/auth';

const tenantRoutes = express.Router();

tenantRoutes
  .route('/')
  .get(protect, authorize('pg-owner', 'admin'), getTenants)
  .post(protect, authorize('pg-owner'), createTenant);

tenantRoutes
  .route('/:id')
  .get(protect, getTenant)
  .put(protect, authorize('pg-owner', 'admin'), updateTenant)
  .delete(protect, authorize('pg-owner', 'admin'), deleteTenant);

export default tenantRoutes;