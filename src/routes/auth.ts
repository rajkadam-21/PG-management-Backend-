import express from 'express';
import { login, registerResident, getMe } from '../controllers/auth';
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

export default router;