import mongoose from 'mongoose';

const locationTriggerSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    label: { type: String, default: '' },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    radiusMeters: { type: Number, default: 250 },
    triggerOn: {
      type: String,
      enum: ['enter', 'exit'],
      default: 'enter',
    },
  },
  { _id: false }
);

const medicineSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      default: 'anonymous',
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String,
      required: true,
      trim: true,
    },
    frequency: {
      type: String,
      default: 'Daily',
      trim: true,
    },
    time: {
      type: String,
      default: '08:00 AM',
      trim: true,
    },
    duration: {
      type: String,
      default: 'Ongoing',
      trim: true,
    },
    purpose: {
      type: String,
      default: '',
      trim: true,
    },
    instructions: {
      type: String,
      default: '',
      trim: true,
    },
    alarmEnabled: {
      type: Boolean,
      default: true,
    },
    locationTrigger: {
      type: locationTriggerSchema,
      default: () => ({}),
    },
    takenDates: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Medicine = mongoose.model('Medicine', medicineSchema);

