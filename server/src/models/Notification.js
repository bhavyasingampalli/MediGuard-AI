import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
      default: 'anonymous',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['MEDICINE_REMINDER', 'FAMILY_ALERT', 'EMERGENCY_ALERT', 'SYSTEM_INFO'],
      required: true,
      default: 'MEDICINE_REMINDER',
      index: true,
    },
    channel: {
      type: String,
      enum: ['PUSH', 'EMAIL', 'IN_APP', 'ALL'],
      default: 'IN_APP',
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    deliveryStatus: {
      type: String,
      enum: ['PENDING', 'SENT', 'DELIVERED', 'FAILED'],
      default: 'SENT',
    },
    metadata: {
      medicineName: { type: String, default: '' },
      dosage: { type: String, default: '' },
      recipientEmail: { type: String, default: '' },
      familyMemberName: { type: String, default: '' },
      location: { type: String, default: '' },
      actionUrl: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
