import express from 'express';
import {
  createBuilding,
  getBuildings,
  getBuilding,
  updateBuilding,
  deleteBuilding,
} from '../controllers/building';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router
  .route('/')
  .get(getBuildings)
  .post(protect, authorize('admin'), createBuilding);

router
  .route('/:id')
  .get(getBuilding)
  .put(protect, authorize('admin'), updateBuilding)
  .delete(protect, authorize('admin'), deleteBuilding);

export default router;