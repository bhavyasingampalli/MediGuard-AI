import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { handleUploadMiddleware } from '../middleware/upload.js';
import {
  verifyMedicine,
  scanPrescription,
  getHistory,
  getHistoryById,
  deleteHistoryById,
  getVerificationStatus,
} from '../controllers/verificationController.js';

const router = Router();

// Status
router.get('/status', asyncHandler(getVerificationStatus));

// History management
router.get('/history', asyncHandler(getHistory));
router.get('/history/:id', asyncHandler(getHistoryById));
router.delete('/history/:id', asyncHandler(deleteHistoryById));

// Core verification route with Multer image upload
router.post('/prescription', handleUploadMiddleware, asyncHandler(scanPrescription));
router.post('/', handleUploadMiddleware, asyncHandler(verifyMedicine));

export default router;
