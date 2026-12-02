import { AppError } from '../utils/AppError.js';
import { extractMedicineFromImage, extractPrescriptionFromImage } from '../services/visionService.js';
import { verifyMedicineData } from '../services/verificationService.js';
import {
  saveVerificationRecord,
  getVerificationHistory,
  getVerificationById,
  deleteVerificationRecord,
} from '../services/historyService.js';
import { getDBStatus } from '../config/db.js';
import { getGeminiStatus } from '../services/geminiService.js';

/**
 * POST /api/verify
 * Upload medicine image and compare with expected medicine name.
 */
export async function verifyMedicine(req, res) {
  if (!req.file) {
    throw new AppError('Image file is required. Upload an image using the "image" form field.', 400, 'MISSING_FILE');
  }

  const { expectedMedicineName, expectedDosage = '', userId = 'anonymous' } = req.body;

  if (!expectedMedicineName || typeof expectedMedicineName !== 'string' || !expectedMedicineName.trim()) {
    throw new AppError('expectedMedicineName is required and must be a non-empty string.', 400, 'VALIDATION_ERROR', {
      field: 'expectedMedicineName',
    });
  }

  // 1. Run Gemini Vision OCR extraction on uploaded image buffer
  const extractedData = await extractMedicineFromImage(req.file.buffer, req.file.mimetype);

  // 2. Perform comparison matching
  const verificationResult = verifyMedicineData({
    expectedMedicineName: expectedMedicineName.trim(),
    expectedDosage: expectedDosage.trim(),
    extractedData,
  });

  // 3. Save to MongoDB / memory history
  const recordToSave = {
    userId: userId.trim(),
    expectedMedicineName: verificationResult.expectedMedicineName,
    expectedDosage: verificationResult.expectedDosage,
    extractedMedicineName: verificationResult.extractedMedicineName,
    extractedDosage: verificationResult.extractedDosage,
    confidenceScore: verificationResult.confidenceScore,
    matchStatus: verificationResult.matchStatus,
    isCorrect: verificationResult.isCorrect,
    matchReason: verificationResult.matchReason,
    extractedDetails: verificationResult.extractedDetails,
    imageMetadata: {
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  };

  const savedRecord = await saveVerificationRecord(recordToSave);

  return res.status(200).json({
    success: true,
    data: {
      id: savedRecord._id,
      matchStatus: verificationResult.matchStatus,
      isCorrect: verificationResult.isCorrect,
      confidenceScore: verificationResult.confidenceScore,
      matchReason: verificationResult.matchReason,
      comparison: {
        expected: {
          name: verificationResult.expectedMedicineName,
          dosage: verificationResult.expectedDosage,
        },
        extracted: {
          name: verificationResult.extractedMedicineName,
          dosage: verificationResult.extractedDosage,
          manufacturer: verificationResult.extractedDetails.manufacturer,
          activeIngredients: verificationResult.extractedDetails.activeIngredients,
          expiryDate: verificationResult.extractedDetails.expiryDate,
          warnings: verificationResult.extractedDetails.warnings,
          rawOcrText: verificationResult.extractedDetails.rawOcrText,
        },
      },
      timestamp: savedRecord.createdAt,
    },
  });
}

/**
 * GET /api/verify/history
 * Get past medicine verification records.
 */
export async function getHistory(req, res) {
  const { userId = 'anonymous', limit = 20, page = 1 } = req.query;

  const result = await getVerificationHistory({
    userId: String(userId),
    limit: Number(limit),
    page: Number(page),
  });

  return res.status(200).json({
    success: true,
    data: result.items,
    pagination: result.pagination,
    meta: { storage: result.storage },
  });
}

/**
 * GET /api/verify/history/:id
 * Retrieve a specific verification record by ID.
 */
export async function getHistoryById(req, res) {
  const { id } = req.params;
  const result = await getVerificationById(id);

  if (!result) {
    throw new AppError('Verification record not found.', 404, 'RECORD_NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    data: result.record,
    meta: { storage: result.storage },
  });
}

/**
 * DELETE /api/verify/history/:id
 * Delete a verification record.
 */
export async function deleteHistoryById(req, res) {
  const { id } = req.params;
  const deleted = await deleteVerificationRecord(id);

  return res.status(200).json({
    success: true,
    data: {
      id,
      deleted,
      message: deleted ? 'Record deleted successfully.' : 'Record not found.',
    },
  });
}

/**
 * GET /api/verify/status
 * Service status endpoint.
 */
export async function getVerificationStatus(_req, res) {
  const db = getDBStatus();
  const gemini = getGeminiStatus();

  return res.status(200).json({
    success: true,
    data: {
      service: 'MediGuard AI Medicine Verification',
      status: gemini.configured ? 'ready' : 'misconfigured',
      db,
      gemini,
      features: {
        imageUpload: true,
        ocrExtraction: true,
        medicineComparison: true,
        mongoDBHistory: db.connected,
      },
    },
  });
}

/**
 * POST /api/verify/prescription
 * Extract structured prescription regimen from uploaded image via Gemini Vision.
 */
export async function scanPrescription(req, res) {
  if (!req.file) {
    throw new AppError('Prescription image is required. Upload an image using the "image" form field.', 400, 'MISSING_FILE');
  }

  const extractedData = await extractPrescriptionFromImage(req.file.buffer, req.file.mimetype);

  return res.status(200).json({
    success: true,
    data: {
      fileName: req.file.originalname,
      extractedData,
    },
  });
}
