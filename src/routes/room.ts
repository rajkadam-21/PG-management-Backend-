import express from 'express';
import {
  createRoom,
  getRooms,
  getRoom,
  updateRoom,
  deleteRoom,
  assignResident,
} from '../controllers/room';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router
  .route('/')
  .get(getRooms)
  .post(protect, authorize('admin'), createRoom);

router
  .route('/:id')
  .get(getRoom)
  .put(protect, authorize('admin'), updateRoom)
  .delete(protect, authorize('admin'), deleteRoom);

router
  .route('/:id/assign')
  .post(protect, authorize('admin'), assignResident);

export default router;