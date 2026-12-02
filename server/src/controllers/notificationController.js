import { AppError } from '../utils/AppError.js';
import {
  sendNotification,
  sendMedicineReminder,
  sendFamilyAlert,
  sendEmergencyAlert,
  getNotificationHistory,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadNotificationCount,
  deleteNotificationRecord,
} from '../services/notificationService.js';

/**
 * POST /api/notifications
 * Send custom notification.
 */
export async function createNotification(req, res) {
  const { userId = 'anonymous', title, message, type, channel, priority, metadata } = req.body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new AppError('Title is required.', 400, 'VALIDATION_ERROR', { field: 'title' });
  }

  if (!message || typeof message !== 'string' || !message.trim()) {
    throw new AppError('Message is required.', 400, 'VALIDATION_ERROR', { field: 'message' });
  }

  const result = await sendNotification({
    userId: String(userId).trim(),
    title: title.trim(),
    message: message.trim(),
    type,
    channel,
    priority,
    metadata: metadata ?? {},
  });

  return res.status(201).json({
    success: true,
    data: result.notification,
    dispatches: result.dispatches,
    meta: { storage: result.storage },
  });
}

/**
 * POST /api/notifications/medicine-reminder
 * Dispatch medicine reminder alert.
 */
export async function triggerMedicineReminder(req, res) {
  const { userId = 'anonymous', medicineName, dosage = '', scheduledTime, recipientEmail } = req.body;

  if (!medicineName || typeof medicineName !== 'string' || !medicineName.trim()) {
    throw new AppError('medicineName is required.', 400, 'VALIDATION_ERROR', { field: 'medicineName' });
  }

  const result = await sendMedicineReminder({
    userId: String(userId).trim(),
    medicineName: medicineName.trim(),
    dosage: String(dosage).trim(),
    scheduledTime,
    recipientEmail,
  });

  return res.status(201).json({
    success: true,
    data: result.notification,
    dispatches: result.dispatches,
  });
}

/**
 * POST /api/notifications/family-alert
 * Dispatch family caregiver alert.
 */
export async function triggerFamilyAlert(req, res) {
  const { userId = 'anonymous', familyMemberName, patientName, medicineName, alertMessage, recipientEmail } = req.body;

  const result = await sendFamilyAlert({
    userId: String(userId).trim(),
    familyMemberName,
    patientName,
    medicineName,
    alertMessage,
    recipientEmail,
  });

  return res.status(201).json({
    success: true,
    data: result.notification,
    dispatches: result.dispatches,
  });
}

/**
 * POST /api/notifications/emergency-alert
 * Dispatch emergency alert.
 */
export async function triggerEmergencyAlert(req, res) {
  const { userId = 'anonymous', patientName, emergencyType, location, recipientEmail } = req.body;

  const result = await sendEmergencyAlert({
    userId: String(userId).trim(),
    patientName,
    emergencyType,
    location,
    recipientEmail,
  });

  return res.status(201).json({
    success: true,
    data: result.notification,
    dispatches: result.dispatches,
  });
}

/**
 * GET /api/notifications
 * Get notification history with filters (isRead, type, pagination).
 */
export async function getNotifications(req, res) {
  const { userId = 'anonymous', isRead, type, limit = 20, page = 1 } = req.query;

  const result = await getNotificationHistory({
    userId: String(userId),
    isRead,
    type: type ? String(type) : undefined,
    limit: Number(limit),
    page: Number(page),
  });

  return res.status(200).json({
    success: true,
    data: result.items,
    unreadCount: result.unreadCount,
    pagination: result.pagination,
    meta: { storage: result.storage },
  });
}

/**
 * GET /api/notifications/unread-count
 * Get count of unread notifications for badge.
 */
export async function getUnreadCount(req, res) {
  const { userId = 'anonymous' } = req.query;
  const result = await getUnreadNotificationCount(String(userId));

  return res.status(200).json({
    success: true,
    data: result,
  });
}

/**
 * PATCH /api/notifications/:id/read
 * Mark notification as read.
 */
export async function markAsRead(req, res) {
  const { id } = req.params;
  const result = await markNotificationAsRead(id);

  if (!result) {
    throw new AppError('Notification not found.', 404, 'NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    data: result.notification,
  });
}

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications for user as read.
 */
export async function markAllAsRead(req, res) {
  const { userId = 'anonymous' } = req.body;
  const result = await markAllNotificationsAsRead(String(userId));

  return res.status(200).json({
    success: true,
    data: {
      modifiedCount: result.modifiedCount,
      message: `Marked ${result.modifiedCount} notifications as read.`,
    },
  });
}

/**
 * DELETE /api/notifications/:id
 * Delete a notification.
 */
export async function deleteNotification(req, res) {
  const { id } = req.params;
  const deleted = await deleteNotificationRecord(id);

  return res.status(200).json({
    success: true,
    data: {
      id,
      deleted,
      message: deleted ? 'Notification deleted successfully.' : 'Notification not found.',
    },
  });
}
