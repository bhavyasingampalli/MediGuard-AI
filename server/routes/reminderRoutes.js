import express from 'express';
import {
  createReminder,
  updateReminder,
  deleteReminder,
  getTodaysReminders,
  getUpcomingReminders,
  getMedicineHistory,
  updateReminderStatus
} from '../controllers/reminderController.js';

const router = express.Router();

// Specific query endpoints
router.get('/today', getTodaysReminders);
router.get('/upcoming', getUpcomingReminders);
router.get('/history', getMedicineHistory);

// Status update endpoint
router.post('/:id/status', updateReminderStatus);

// Standard CRUD endpoints
router.route('/')
  .post(createReminder);

router.route('/:id')
  .put(updateReminder)
  .delete(deleteReminder);

export default router;
