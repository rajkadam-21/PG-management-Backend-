import express from 'express';
import {
  getMaintenanceRequests,
  getMaintenanceRequest,
  createMaintenanceRequest,
  updateMaintenanceRequest,
  deleteMaintenanceRequest,
} from '../controllers/maintenance';
import { protect, authorize } from '../middleware/auth';

const maintenanceRoutes = express.Router();

maintenanceRoutes
  .route('/')
  .get(protect, getMaintenanceRequests)
  .post(protect, authorize('tenant'), createMaintenanceRequest);

maintenanceRoutes
  .route('/:id')
  .get(protect, getMaintenanceRequest)
  .put(protect, authorize('pg-owner', 'admin'), updateMaintenanceRequest)
  .delete(protect, authorize('pg-owner', 'admin'), deleteMaintenanceRequest);

export default maintenanceRoutes;