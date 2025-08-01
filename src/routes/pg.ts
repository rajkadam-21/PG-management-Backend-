import express from 'express';
import {
  getPGs,
  getPG,
  createPG,
  updatePG,
  deletePG,
  getPGRooms,
} from '../controllers/pg';
import { protect, authorize } from '../middleware/auth';

const pgRoutes = express.Router();

pgRoutes
  .route('/')
  .get(getPGs)
  .post(protect, authorize('pg-owner'), createPG);

pgRoutes
  .route('/:id')
  .get(getPG)
  .put(protect, authorize('pg-owner'), updatePG)
  .delete(protect, authorize('pg-owner'), deletePG);

pgRoutes.route('/:id/rooms').get(getPGRooms);

export default pgRoutes;
