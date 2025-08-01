import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from '../controllers/notification';
import { protect } from '../middleware/auth';

const notificationRoutes = express.Router();

notificationRoutes.route('/').get(protect, getNotifications);
notificationRoutes.route('/:id/read').put(protect, markAsRead);
notificationRoutes.route('/read-all').put(protect, markAllAsRead);

export default notificationRoutes;