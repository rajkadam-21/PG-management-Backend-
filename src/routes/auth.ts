import express from 'express';
import { login, registerResident, getMe, changePassword } from '../controllers/auth';
import { protect, authorize } from '../middleware/auth';

const router = express.Router();

router.post('/login', login);
router.post(
  '/register',
  protect,
  authorize('admin'),
  registerResident
);
router.get('/me', protect, getMe);
router.post('/change-password', protect, changePassword);

export default router;