import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  getDashboardStats,
  getDaily,
  getWeekly,
  getMonthly,
  getAdherence,
  getMissed,
  getCompletion,
  seedLogs,
  getLogs,
  createLog,
  getStreaks,
} from '../controllers/reportController.js';

const router = Router();

// Analytics & Reports endpoints
router.get('/dashboard', asyncHandler(getDashboardStats));
router.get('/daily', asyncHandler(getDaily));
router.get('/weekly', asyncHandler(getWeekly));
router.get('/monthly', asyncHandler(getMonthly));
router.get('/adherence', asyncHandler(getAdherence));
router.get('/missed', asyncHandler(getMissed));
router.get('/completion', asyncHandler(getCompletion));
router.get('/streaks', asyncHandler(getStreaks));
router.get('/logs', asyncHandler(getLogs));
router.post('/logs', asyncHandler(createLog));

// Sample data seeder
router.post('/seed', asyncHandler(seedLogs));

export default router;
