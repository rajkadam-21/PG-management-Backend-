import express from 'express';
import {
  createQuery,
  getQueries,
  getQuery,
  updateQueryStatus,
  addQueryImages,
  deleteQuery,
} from '../controllers/query';
import { protect, authorize } from '../middleware/auth';
import upload  from '../middleware/upload';

const queryRoutes = express.Router();

queryRoutes
  .route('/')
  .get(protect, getQueries)
  .post(protect, authorize('resident'), upload.array('images', 5), createQuery);

queryRoutes
  .route('/:id')
  .get(protect, getQuery)
  .delete(protect, deleteQuery);

queryRoutes
  .route('/:id/status')
  .put(protect, authorize('admin'), updateQueryStatus);

queryRoutes
  .route('/:id/images')
  .post(protect, upload.array('images', 5), addQueryImages);

export default queryRoutes;