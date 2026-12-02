import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

let genAI = null;

function ensureClient() {
  if (!env.geminiApiKey) {
    throw new AppError(
      'Gemini API key is not configured. Set GEMINI_API_KEY in your environment.',
      503,
      'GEMINI_NOT_CONFIGURED'
    );
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(env.geminiApiKey);
  }

  return genAI;
}

/**
 * Extract medicine details from an image buffer using Google Gemini Vision model.
 *
 * @param {Buffer} imageBuffer - Raw image buffer
 * @param {string} mimeType - Image mime type (e.g. image/jpeg, image/png)
 * @returns {Promise<{
 *   extractedMedicineName: string,
 *   extractedDosage: string,
 *   activeIngredients: string[],
 *   manufacturer: string,
 *   expiryDate: string,
 *   rawOcrText: string,
 *   visionConfidence: number,
 *   warnings: string[]
 * }>}
 */
export async function extractMedicineFromImage(imageBuffer, mimeType = 'image/jpeg') {
  const client = ensureClient();
  const model = client.getGenerativeModel({
    model: env.geminiModel,
    generationConfig: {
      temperature: 0.1, // Low temperature for factual OCR extraction
      responseMimeType: 'application/json',
    },
  });

  const prompt = `You are a medical OCR specialist. Analyze this medicine packaging, pill bottle, blister pack, or prescription label image and extract accurate medicine details.

Respond ONLY with a JSON object matching this schema:
{
  "extractedMedicineName": "Primary brand or generic medicine name (e.g. Metformin, Paracetamol, Lipitor). Write 'Unknown' if not readable.",
  "extractedDosage": "Dosage amount and unit if visible (e.g. 500 mg, 10 ml, 50 mcg). Write '' if not found.",
  "activeIngredients": ["List active chemical compounds if visible"],
  "manufacturer": "Pharmaceutical manufacturer name if visible, or ''",
  "expiryDate": "Expiry date if visible (e.g. 12/2026), or ''",
  "rawOcrText": "All readable text captured from the image label",
  "visionConfidence": 85, // Integer 0-100 indicating how clear and legible the label text was in the image
  "warnings": ["Any visible warnings like 'Keep out of reach of children' or safety alerts"]
}`;

  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType,
    },
  };

  try {
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();

    if (!responseText || !responseText.trim()) {
      throw new AppError('Gemini Vision returned an empty OCR response.', 502, 'GEMINI_EMPTY_RESPONSE');
    }

    const parsed = JSON.parse(responseText.trim());

    return {
      extractedMedicineName: parsed.extractedMedicineName ?? 'Unknown',
      extractedDosage: parsed.extractedDosage ?? '',
      activeIngredients: Array.isArray(parsed.activeIngredients) ? parsed.activeIngredients : [],
      manufacturer: parsed.manufacturer ?? '',
      expiryDate: parsed.expiryDate ?? '',
      rawOcrText: parsed.rawOcrText ?? '',
      visionConfidence: typeof parsed.visionConfidence === 'number' ? Math.min(100, Math.max(0, parsed.visionConfidence)) : 75,
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof SyntaxError) {
      throw new AppError('Failed to parse OCR response from Gemini Vision.', 502, 'GEMINI_PARSE_ERROR');
    }

    const msg = err?.message ?? 'Unknown error';
    if (msg.includes('API key') || msg.includes('API_KEY_INVALID')) {
      throw new AppError('Invalid Gemini API key.', 401, 'GEMINI_AUTH_ERROR');
    }
    if (msg.includes('quota') || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      throw new AppError('Gemini API rate limit exceeded.', 429, 'GEMINI_RATE_LIMIT');
    }

    throw new AppError(`Gemini Vision error: ${msg}`, 502, 'GEMINI_VISION_ERROR');
  }
}

/**
 * Extract structured prescription & medicine schedule details from an uploaded prescription image.
 */
export async function extractPrescriptionFromImage(imageBuffer, mimeType = 'image/jpeg') {
  const client = ensureClient();
  const model = client.getGenerativeModel({
    model: env.geminiModel,
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  });

  const prompt = `You are a medical prescription OCR assistant. Analyze this prescription document or pharmacy label and extract the prescribing doctor, clinic, medications, and safety notes.

Respond ONLY with JSON matching this schema:
{
  "doctor": "Prescribing doctor name or 'Unknown Physician'",
  "clinic": "Clinic or hospital name or 'General Clinic'",
  "confidenceScore": "95%",
  "medicines": [
    {
      "name": "Medicine name",
      "dosage": "e.g. 500mg",
      "frequency": "Daily | Twice daily | Three times daily | As needed",
      "time": "Suggested time(s) e.g. 08:00 AM or 08:00 AM, 08:00 PM",
      "duration": "e.g. 7 days or Ongoing",
      "purpose": "Medical indication if readable",
      "instructions": "Food/administration instructions"
    }
  ],
  "safetyNotes": "Important warnings or contraindications noticed on the label"
}`;

  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType,
    },
  };

  try {
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    if (!responseText || !responseText.trim()) {
      throw new AppError('Gemini Vision returned an empty prescription OCR response.', 502, 'GEMINI_EMPTY_RESPONSE');
    }
    const parsed = JSON.parse(responseText.trim());
    return {
      doctor: parsed.doctor || 'Unknown Physician',
      clinic: parsed.clinic || 'General Clinic',
      date: new Date().toISOString().split('T')[0],
      confidenceScore: parsed.confidenceScore || '90%',
      medicines: Array.isArray(parsed.medicines) ? parsed.medicines : [],
      safetyNotes: parsed.safetyNotes || '',
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof SyntaxError) {
      throw new AppError('Failed to parse prescription OCR response from Gemini Vision.', 502, 'GEMINI_PARSE_ERROR');
    }
    const msg = err?.message ?? 'Unknown error';
    if (msg.includes('API key') || msg.includes('API_KEY_INVALID')) {
      throw new AppError('Invalid Gemini API key.', 401, 'GEMINI_AUTH_ERROR');
    }
    if (msg.includes('quota') || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
      throw new AppError('Gemini API rate limit exceeded.', 429, 'GEMINI_RATE_LIMIT');
    }
    throw new AppError(`Gemini Vision error: ${msg}`, 502, 'GEMINI_VISION_ERROR');
  }
}
