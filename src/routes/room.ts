import express from 'express';
import {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
} from '../controllers/room';
import { protect, authorize } from '../middleware/auth';

const roomRoutes = express.Router();

roomRoutes
  .route('/')
  .get(getRooms)
  .post(protect, authorize('pg-owner'), createRoom);

roomRoutes
  .route('/:id')
  .get(getRoom)
  .put(protect, authorize('pg-owner'), updateRoom)
  .delete(protect, authorize('pg-owner'), deleteRoom);

export default roomRoutes;