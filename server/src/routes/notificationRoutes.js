import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  createNotification,
  triggerMedicineReminder,
  triggerFamilyAlert,
  triggerEmergencyAlert,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../controllers/notificationController.js';

const router = Router();

// History & Status queries
router.get('/', asyncHandler(getNotifications));
router.get('/unread-count', asyncHandler(getUnreadCount));

// Read status updates
router.patch('/read-all', asyncHandler(markAllAsRead));
router.patch('/:id/read', asyncHandler(markAsRead));

// Deletion
router.delete('/:id', asyncHandler(deleteNotification));

// Creation & Trigger endpoints
router.post('/', asyncHandler(createNotification));
router.post('/medicine-reminder', asyncHandler(triggerMedicineReminder));
router.post('/family-alert', asyncHandler(triggerFamilyAlert));
router.post('/emergency-alert', asyncHandler(triggerEmergencyAlert));

export default router;
