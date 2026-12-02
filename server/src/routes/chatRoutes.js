import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  sendMessage,
  getSession,
  deleteSession,
  listLanguages,
  listCategories,
  getChatStatus,
} from '../controllers/chatController.js';

const router = Router();

// Metadata & health
router.get('/status', asyncHandler(getChatStatus));
router.get('/languages', asyncHandler(listLanguages));
router.get('/categories', asyncHandler(listCategories));

// Session management
router.get('/session/:sessionId', asyncHandler(getSession));
router.delete('/session/:sessionId', asyncHandler(deleteSession));

// Core chat endpoint
router.post('/', asyncHandler(sendMessage));

export default router;
