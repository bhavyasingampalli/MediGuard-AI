import { BASE_SYSTEM_PROMPT } from './systemPrompts.js';
import { CHAT_CATEGORIES, CATEGORY_PROMPTS } from './categoryPrompts.js';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_INSTRUCTIONS,
  detectLanguage,
} from './languagePrompts.js';

export {
  SUPPORTED_LANGUAGES,
  CHAT_CATEGORIES,
  CATEGORY_PROMPTS,
  LANGUAGE_INSTRUCTIONS,
  detectLanguage,
};

export function isValidLanguage(code) {
  return Object.prototype.hasOwnProperty.call(SUPPORTED_LANGUAGES, code);
}

export function isValidCategory(code) {
  return Object.prototype.hasOwnProperty.call(CHAT_CATEGORIES, code);
}

/**
 * Detect likely category from user message keywords (fallback when client omits category).
 */
export function detectCategory(message = '') {
  const text = message.toLowerCase();

  const emergencyPatterns = [
    'emergency', 'sos', 'chest pain', 'heart attack', 'stroke', 'bleeding',
    'can\'t breathe', 'overdose', 'unconscious', '108', '112', '911',
    'అత్యవసర', 'ఎమర్జెన్సీ', 'ఆపత్కాల', 'आपातकाल', 'इमरजेंसी',
  ];
  if (emergencyPatterns.some((p) => text.includes(p))) return CHAT_CATEGORIES.emergency;

  const reminderPatterns = [
    'remind', 'reminder', 'schedule', 'forgot', 'missed dose', 'when to take',
    'alarm', 'adherence', 'refill', 'గుర్తు', 'రిమైండర్', 'యాద', 'अनुस्मारक', 'याद',
  ];
  if (reminderPatterns.some((p) => text.includes(p))) return CHAT_CATEGORIES.reminder;

  const medicinePatterns = [
    'medicine', 'medication', 'drug', 'pill', 'tablet', 'dosage', 'side effect',
    'interaction', 'aspirin', 'metformin', 'warfarin', 'ibuprofen',
    'మందు', 'ఔషధ', 'దవా', 'दवा', 'दवाई', 'दवाओं',
  ];
  if (medicinePatterns.some((p) => text.includes(p))) return CHAT_CATEGORIES.medicine;

  const healthPatterns = [
    'symptom', 'blood pressure', 'diabetes', 'glucose', 'heart rate', 'fever',
    'pain', 'health', 'vitals', 'cholesterol', 'hypertension', 'tips', 'wellness',
    'ఆరోగ్య', 'లక్షణ', 'स्वास्थ्य', 'लक्षण', 'टिप्स',
  ];
  if (healthPatterns.some((p) => text.includes(p))) return CHAT_CATEGORIES.health;

  return CHAT_CATEGORIES.general;
}

/**
 * Build full system prompt instruction dynamically without hardcoding.
 */
export function buildSystemPrompt(language = 'en', category = 'general', context = {}) {
  const langInstruction = LANGUAGE_INSTRUCTIONS[language] ?? LANGUAGE_INSTRUCTIONS.en;
  const categoryPrompt = CATEGORY_PROMPTS[category] ?? CATEGORY_PROMPTS.general;

  let contextBlock = '';
  if (context && Object.keys(context).length > 0) {
    const parts = [];
    if (context.userName) parts.push(`Patient name: ${context.userName}`);
    if (context.age) parts.push(`Age: ${context.age}`);
    if (context.conditions) parts.push(`Known conditions: ${context.conditions}`);
    if (context.allergies) parts.push(`Allergies: ${context.allergies}`);
    if (context.medicines?.length) {
      parts.push(
        `Current medications: ${context.medicines
          .map((m) => `${m.name} ${m.dosage ?? ''}`.trim())
          .join(', ')}`
      );
    }
    if (parts.length) {
      contextBlock = `\n\nUSER CONTEXT (use to personalize response, do not invent missing data):\n${parts.join('\n')}`;
    }
  }

  return `${BASE_SYSTEM_PROMPT}

${categoryPrompt}

LANGUAGE REQUIREMENT:
${langInstruction} Respond ONLY in ${SUPPORTED_LANGUAGES[language]?.name ?? 'English'}. Do NOT reply in any other language.${contextBlock}`;
}
