/**
 * Normalize medicine strings for comparison.
 */
function cleanString(str = '') {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Basic Levenshtein / Dice coefficient fuzzy similarity (0 - 1).
 */
function calculateSimilarity(str1 = '', str2 = '') {
  const s1 = cleanString(str1);
  const s2 = cleanString(str2);

  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1;
  if (s1.includes(s2) || s2.includes(s1)) return 0.85;

  // Word overlap
  const words1 = new Set(s1.split(' '));
  const words2 = new Set(s2.split(' '));
  const intersection = [...words1].filter((w) => words2.has(w) && w.length > 2);
  if (intersection.length > 0) {
    const maxLen = Math.max(words1.size, words2.size);
    return Math.min(0.9, 0.5 + (intersection.length / maxLen) * 0.4);
  }

  return 0;
}

/**
 * Compare expected medicine vs extracted vision OCR data.
 *
 * @param {object} params
 * @param {string} params.expectedMedicineName
 * @param {string} [params.expectedDosage]
 * @param {object} params.extractedData
 * @returns {{
 *   matchStatus: 'CORRECT_MEDICINE' | 'WRONG_MEDICINE' | 'UNCERTAIN',
 *   isCorrect: boolean,
 *   confidenceScore: number,
 *   matchReason: string,
 *   expectedMedicineName: string,
 *   expectedDosage: string,
 *   extractedMedicineName: string,
 *   extractedDosage: string,
 *   extractedDetails: object
 * }}
 */
export function verifyMedicineData({
  expectedMedicineName,
  expectedDosage = '',
  extractedData,
}) {
  const cleanExpected = cleanString(expectedMedicineName);
  const cleanExtracted = cleanString(extractedData.extractedMedicineName);
  const cleanRawText = cleanString(extractedData.rawOcrText);

  if (!cleanExpected) {
    throw new Error('Expected medicine name is required for verification.');
  }

  const isUnknown =
    !cleanExtracted ||
    cleanExtracted === 'unknown' ||
    (extractedData.visionConfidence < 30 && !cleanRawText.includes(cleanExpected));

  if (isUnknown) {
    return {
      matchStatus: 'UNCERTAIN',
      isCorrect: false,
      confidenceScore: Math.round(extractedData.visionConfidence * 0.4),
      matchReason: `Could not clearly read the medicine label from the image. Please upload a sharper image with clear lighting showing the drug name.`,
      expectedMedicineName,
      expectedDosage,
      extractedMedicineName: extractedData.extractedMedicineName || 'Unreadable',
      extractedDosage: extractedData.extractedDosage || '',
      extractedDetails: extractedData,
    };
  }

  // Check direct name similarity
  let nameSimilarity = calculateSimilarity(cleanExpected, cleanExtracted);

  // Check active ingredients if name similarity is low
  if (nameSimilarity < 0.6 && extractedData.activeIngredients?.length > 0) {
    for (const ingredient of extractedData.activeIngredients) {
      const ingSim = calculateSimilarity(cleanExpected, ingredient);
      if (ingSim > nameSimilarity) {
        nameSimilarity = ingSim;
      }
    }
  }

  // Check raw OCR text fallback
  if (nameSimilarity < 0.6 && cleanRawText.includes(cleanExpected)) {
    nameSimilarity = 0.8;
  }

  // Dosage similarity check if expectedDosage is provided
  let dosageMatch = true;
  let dosageBonus = 0;

  if (expectedDosage && extractedData.extractedDosage) {
    const cleanExpDosage = cleanString(expectedDosage);
    const cleanExtDosage = cleanString(extractedData.extractedDosage);

    if (cleanExpDosage === cleanExtDosage || cleanExtDosage.includes(cleanExpDosage)) {
      dosageBonus = 10;
    } else {
      dosageMatch = false;
    }
  }

  // Combine name similarity and vision confidence into final confidence score (0-100)
  const rawScore = Math.round(
    nameSimilarity * 70 + (extractedData.visionConfidence / 100) * 20 + dosageBonus
  );
  const confidenceScore = Math.min(100, Math.max(0, rawScore));

  const isMatch = confidenceScore >= 65;
  const matchStatus = isMatch ? 'CORRECT_MEDICINE' : 'WRONG_MEDICINE';

  let matchReason = '';
  if (isMatch) {
    matchReason = `VERIFIED MATCH (${confidenceScore}% confidence): Scanned medicine '${extractedData.extractedMedicineName}' ${extractedData.extractedDosage ? `(${extractedData.extractedDosage})` : ''} matches expected medicine '${expectedMedicineName}'.`;
  } else {
    matchReason = `WARNING - MEDICINE MISMATCH ALERT: Scanned label shows '${extractedData.extractedMedicineName}' ${extractedData.extractedDosage ? `(${extractedData.extractedDosage})` : ''}, but expected medicine was '${expectedMedicineName}'. Do NOT take this medicine if it does not match your prescription!`;
  }

  return {
    matchStatus,
    isCorrect: isMatch,
    confidenceScore,
    matchReason,
    expectedMedicineName,
    expectedDosage,
    extractedMedicineName: extractedData.extractedMedicineName,
    extractedDosage: extractedData.extractedDosage,
    extractedDetails: {
      manufacturer: extractedData.manufacturer,
      activeIngredients: extractedData.activeIngredients,
      expiryDate: extractedData.expiryDate,
      warnings: extractedData.warnings,
      rawOcrText: extractedData.rawOcrText,
    },
  };
}
