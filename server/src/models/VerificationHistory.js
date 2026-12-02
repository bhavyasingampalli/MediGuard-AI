import mongoose from 'mongoose';

const verificationHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: 'anonymous',
      index: true,
    },
    expectedMedicineName: {
      type: String,
      required: true,
      trim: true,
    },
    expectedDosage: {
      type: String,
      default: '',
      trim: true,
    },
    extractedMedicineName: {
      type: String,
      default: 'Unknown',
      trim: true,
    },
    extractedDosage: {
      type: String,
      default: '',
      trim: true,
    },
    confidenceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchStatus: {
      type: String,
      enum: ['CORRECT_MEDICINE', 'WRONG_MEDICINE', 'UNCERTAIN'],
      required: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    matchReason: {
      type: String,
      default: '',
    },
    extractedDetails: {
      manufacturer: { type: String, default: '' },
      activeIngredients: { type: [String], default: [] },
      expiryDate: { type: String, default: '' },
      warnings: { type: [String], default: [] },
      rawOcrText: { type: String, default: '' },
    },
    imageMetadata: {
      originalName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      size: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export const VerificationHistory = mongoose.model(
  'VerificationHistory',
  verificationHistorySchema
);
