import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { authenticateToken } from '../middleware/auth.js';
import { getMe, updateMe } from '../controllers/authController.js';

const router = Router();

router.get('/profile', authenticateToken, asyncHandler(getMe));
router.put('/profile', authenticateToken, asyncHandler(updateMe));

export default router;

