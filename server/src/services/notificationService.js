import { Notification } from '../models/Notification.js';
import { getDBStatus } from '../config/db.js';
import { randomUUID } from 'crypto';

// Memory fallback store when MongoDB is offline
const memoryNotifications = [];
const MAX_MEMORY_NOTIFICATIONS = 200;

/**
 * Dispatch Push / Webhook Notification payload.
 * Only reports external delivery if ALERT_WEBHOOK_URL is configured.
 */
async function dispatchPushNotification({ title, message, priority, metadata }) {
  console.log(`[IN-APP/PUSH LOG - ${priority}] Title: "${title}" | Message: "${message}"`);
  const webhookUrl = process.env.ALERT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message, priority, metadata, sentAt: new Date().toISOString() }),
      });
      return {
        success: resp.ok,
        sentExternally: resp.ok,
        mode: 'webhook',
        statusCode: resp.status,
        pushedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        success: false,
        sentExternally: false,
        mode: 'webhook_failed',
        reason: err.message,
      };
    }
  }
  return {
    success: true,
    sentExternally: false,
    mode: 'in_app_logged',
    reason: 'No external push/SMS provider (ALERT_WEBHOOK_URL / Twilio) configured.',
    pushedAt: new Date().toISOString(),
  };
}

/**
 * Dispatch Email Notification payload.
 * Never claims external email delivery unless SMTP/webhook is configured.
 */
async function dispatchEmailNotification({ recipientEmail, title, message }) {
  const recipient = recipientEmail || '';
  console.log(`[EMAIL LOG] To: ${recipient || '(none)'} | Subject: "${title}" | Body: "${message}"`);
  return {
    success: false,
    sentExternally: false,
    mode: 'not_configured',
    emailedTo: recipient || null,
    reason: 'No SMTP provider (SMTP_HOST/SMTP_USER/SMTP_PASS) configured in server/.env.',
  };
}

/**
 * Send a generic notification and save to history.
 */
export async function sendNotification({
  userId = 'anonymous',
  title,
  message,
  type = 'SYSTEM_INFO',
  channel = 'ALL',
  priority = 'MEDIUM',
  metadata = {},
}) {
  if (!title || !message) {
    throw new Error('Notification title and message are required.');
  }

  // Handle Push & Email dispatches based on channel
  let pushResult = null;
  let emailResult = null;

  if (channel === 'PUSH' || channel === 'ALL') {
    pushResult = await dispatchPushNotification({ title, message, priority, metadata });
  }

  if (channel === 'EMAIL' || channel === 'ALL') {
    emailResult = await dispatchEmailNotification({
      recipientEmail: metadata.recipientEmail,
      title,
      message,
      metadata,
    });
  }

  const notificationData = {
    userId,
    title,
    message,
    type,
    channel,
    priority,
    isRead: false,
    readAt: null,
    deliveryStatus: 'DELIVERED',
    metadata: {
      medicineName: metadata.medicineName || '',
      dosage: metadata.dosage || '',
      recipientEmail: metadata.recipientEmail || '',
      familyMemberName: metadata.familyMemberName || '',
      location: metadata.location || '',
      actionUrl: metadata.actionUrl || '',
    },
  };

  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const doc = await Notification.create(notificationData);
      return {
        notification: doc.toObject(),
        dispatches: { push: pushResult, email: emailResult },
        storage: 'mongodb',
      };
    } catch (err) {
      console.error('[notificationService] Failed to save to MongoDB:', err.message);
    }
  }

  // Memory fallback
  const fallbackObj = {
    _id: randomUUID(),
    ...notificationData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  memoryNotifications.unshift(fallbackObj);
  if (memoryNotifications.length > MAX_MEMORY_NOTIFICATIONS) {
    memoryNotifications.pop();
  }

  return {
    notification: fallbackObj,
    dispatches: { push: pushResult, email: emailResult },
    storage: 'memory',
  };
}

/**
 * 1. Send Medicine Reminder Notification
 */
export async function sendMedicineReminder({ userId, medicineName, dosage, scheduledTime, recipientEmail }) {
  const timeStr = scheduledTime ? new Date(scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now';
  return sendNotification({
    userId,
    title: `⏰ Medicine Reminder: ${medicineName}`,
    message: `It's time to take your medication: ${medicineName} (${dosage || '1 dose'}) scheduled for ${timeStr}.`,
    type: 'MEDICINE_REMINDER',
    channel: 'ALL',
    priority: 'HIGH',
    metadata: {
      medicineName,
      dosage,
      recipientEmail,
      actionUrl: '/dashboard/medicines',
    },
  });
}

/**
 * 2. Send Family Caregiver Alert Notification
 */
export async function sendFamilyAlert({ userId, familyMemberName, patientName, medicineName, alertMessage, recipientEmail }) {
  return sendNotification({
    userId,
    title: `👨‍👩‍👧 Family Alert: ${patientName || 'Family Member'} Update`,
    message: alertMessage || `Caregiver Alert: ${patientName} missed their dose of ${medicineName || 'scheduled medicine'}.`,
    type: 'FAMILY_ALERT',
    channel: 'ALL',
    priority: 'HIGH',
    metadata: {
      familyMemberName,
      medicineName,
      recipientEmail,
      actionUrl: '/family-safety',
    },
  });
}

/**
 * 3. Send Emergency SOS / Critical Alert Notification
 */
export async function sendEmergencyAlert({ userId, patientName, emergencyType, location, recipientEmail }) {
  return sendNotification({
    userId,
    title: `🚨 EMERGENCY ALERT: Immediate Attention Required`,
    message: `CRITICAL ALERT for ${patientName || 'User'}: ${emergencyType || 'Emergency SOS triggered'}. Location: ${location || 'Unknown'}. Please reach out immediately!`,
    type: 'EMERGENCY_ALERT',
    channel: 'ALL',
    priority: 'CRITICAL',
    metadata: {
      location,
      recipientEmail,
      actionUrl: '/emergency',
    },
  });
}

/**
 * Fetch Notification History with read/unread filtering & pagination.
 */
export async function getNotificationHistory({ userId = 'anonymous', isRead, type, limit = 20, page = 1 } = {}) {
  const dbStatus = getDBStatus();
  const numericLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const numericPage = Math.max(1, Number(page) || 1);
  const skip = (numericPage - 1) * numericLimit;

  if (dbStatus.connected) {
    try {
      const filter = { userId };
      if (typeof isRead === 'boolean' || isRead === 'true' || isRead === 'false') {
        filter.isRead = String(isRead) === 'true';
      }
      if (type) {
        filter.type = type;
      }

      const total = await Notification.countDocuments(filter);
      const items = await Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(numericLimit)
        .lean();

      const unreadCount = await Notification.countDocuments({ userId, isRead: false });

      return {
        items,
        unreadCount,
        pagination: {
          total,
          page: numericPage,
          limit: numericLimit,
          totalPages: Math.ceil(total / numericLimit) || 1,
        },
        storage: 'mongodb',
      };
    } catch (err) {
      console.error('[notificationService] Fetch error:', err.message);
    }
  }

  // Memory fallback logic
  let filtered = memoryNotifications.filter((n) => n.userId === userId);

  if (typeof isRead === 'boolean' || isRead === 'true' || isRead === 'false') {
    const readBool = String(isRead) === 'true';
    filtered = filtered.filter((n) => n.isRead === readBool);
  }
  if (type) {
    filtered = filtered.filter((n) => n.type === type);
  }

  const unreadCount = memoryNotifications.filter((n) => n.userId === userId && !n.isRead).length;
  const paginated = filtered.slice(skip, skip + numericLimit);

  return {
    items: paginated,
    unreadCount,
    pagination: {
      total: filtered.length,
      page: numericPage,
      limit: numericLimit,
      totalPages: Math.ceil(filtered.length / numericLimit) || 1,
    },
    storage: 'memory',
  };
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationAsRead(id) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const updated = await Notification.findByIdAndUpdate(
        id,
        { isRead: true, readAt: new Date() },
        { new: true }
      ).lean();
      if (updated) return { notification: updated, storage: 'mongodb' };
    } catch (_err) {
      // ObjectId invalid or missing
    }
  }

  const item = memoryNotifications.find((n) => String(n._id) === String(id));
  if (item) {
    item.isRead = true;
    item.readAt = new Date().toISOString();
    return { notification: item, storage: 'memory' };
  }

  return null;
}

/**
 * Mark all unread notifications for user as read.
 */
export async function markAllNotificationsAsRead(userId = 'anonymous') {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const res = await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      return { modifiedCount: res.modifiedCount, storage: 'mongodb' };
    } catch (err) {
      console.error('[notificationService] markAllAsRead error:', err.message);
    }
  }

  let count = 0;
  for (const n of memoryNotifications) {
    if (n.userId === userId && !n.isRead) {
      n.isRead = true;
      n.readAt = new Date().toISOString();
      count++;
    }
  }

  return { modifiedCount: count, storage: 'memory' };
}

/**
 * Get unread notifications count for badge.
 */
export async function getUnreadNotificationCount(userId = 'anonymous') {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const count = await Notification.countDocuments({ userId, isRead: false });
      return { unreadCount: count, storage: 'mongodb' };
    } catch (_err) {}
  }

  const count = memoryNotifications.filter((n) => n.userId === userId && !n.isRead).length;
  return { unreadCount: count, storage: 'memory' };
}

/**
 * Delete a notification by ID.
 */
export async function deleteNotificationRecord(id) {
  const dbStatus = getDBStatus();

  if (dbStatus.connected) {
    try {
      const deleted = await Notification.findByIdAndDelete(id);
      if (deleted) return true;
    } catch (_err) {}
  }

  const idx = memoryNotifications.findIndex((n) => String(n._id) === String(id));
  if (idx !== -1) {
    memoryNotifications.splice(idx, 1);
    return true;
  }

  return false;
}
