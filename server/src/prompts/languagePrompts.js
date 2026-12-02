export const SUPPORTED_LANGUAGES = {
  en: { code: 'en', name: 'English', nativeName: 'English' },
  te: { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
};

export const LANGUAGE_INSTRUCTIONS = {
  en: 'Respond entirely in English.',
  te: 'Respond entirely in Telugu (తెలుగు). Use clear, simple Telugu that patients and caregivers can understand.',
  hi: 'Respond entirely in Hindi (हिन्दी). Use clear, simple Hindi that patients and caregivers can understand.',
};

/**
 * Detect language from text characters (Devanagari script for Hindi, Telugu script for Telugu, default English).
 */
export function detectLanguage(text = '') {
  if (!text || typeof text !== 'string') return 'en';

  // Devanagari script range: \u0900-\u097F
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hi';
  }

  // Telugu script range: \u0C00-\u0C7F
  if (/[\u0C00-\u0C7F]/.test(text)) {
    return 'te';
  }

  return 'en';
}
