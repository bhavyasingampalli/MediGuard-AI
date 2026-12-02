import mongoose from 'mongoose';

const medicationLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: 'anonymous',
      index: true,
    },
    reminderId: {
      type: String,
      default: null,
      index: true,
    },
    medicineName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    dosage: {
      type: String,
      default: '',
      trim: true,
    },
    dateKey: {
      type: String, // Local YYYY-MM-DD
      default: '',
      index: true,
    },
    slotTime: {
      type: String,
      default: '',
      trim: true,
    },
    scheduledTime: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['TAKEN', 'MISSED', 'SKIPPED', 'PENDING'],
      required: true,
      default: 'PENDING',
      index: true,
    },
    takenAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

medicationLogSchema.index({ userId: 1, scheduledTime: -1 });
medicationLogSchema.index({ userId: 1, status: 1, scheduledTime: -1 });
medicationLogSchema.index({ userId: 1, dateKey: 1, medicineName: 1 });

export const MedicationLog = mongoose.model('MedicationLog', medicationLogSchema);
