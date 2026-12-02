import { AppError } from '../utils/AppError.js';
import {
  SUPPORTED_LANGUAGES,
  CHAT_CATEGORIES,
  isValidLanguage,
  isValidCategory,
  detectCategory,
  detectLanguage,
} from '../prompts/templates.js';
import { generateChatReply, getGeminiStatus } from '../services/geminiService.js';
import {
  getOrCreateSession,
  updateSessionMeta,
  clearSession,
  getSessionSummary,
  getActiveSessionCount,
} from '../services/memoryService.js';

/**
 * POST /api/chat
 * Send a message and receive an AI reply.
 */
export async function sendMessage(req, res) {
  const { message, category, sessionId, context } = req.body;
  let { language } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    throw new AppError('Message is required and must be a non-empty string.', 400, 'VALIDATION_ERROR', {
      field: 'message',
    });
  }

  if (message.trim().length > 4000) {
    throw new AppError('Message exceeds maximum length of 4000 characters.', 400, 'VALIDATION_ERROR', {
      field: 'message',
      maxLength: 4000,
    });
  }

  // Auto-detect language if omitted or set to 'auto'
  if (!language || language === 'auto') {
    language = detectLanguage(message);
  }

  if (!isValidLanguage(language)) {
    throw new AppError(
      `Unsupported language "${language}". Supported: ${Object.keys(SUPPORTED_LANGUAGES).join(', ')}`,
      400,
      'VALIDATION_ERROR',
      { field: 'language', supported: Object.keys(SUPPORTED_LANGUAGES) }
    );
  }

  const resolvedCategory = category
    ? (isValidCategory(category) ? category : null)
    : detectCategory(message);

  if (category && !resolvedCategory) {
    throw new AppError(
      `Unsupported category "${category}". Supported: ${Object.values(CHAT_CATEGORIES).join(', ')}`,
      400,
      'VALIDATION_ERROR',
      { field: 'category', supported: Object.values(CHAT_CATEGORIES) }
    );
  }

  const { id: activeSessionId, isNew } = getOrCreateSession(sessionId);
  updateSessionMeta(activeSessionId, {
    language,
    category: resolvedCategory,
    context: context ?? {},
  });

  const { reply, usage } = await generateChatReply({
    sessionId: activeSessionId,
    message: message.trim(),
    language,
    category: resolvedCategory,
    context: context ?? {},
  });

  return res.status(200).json({
    success: true,
    data: {
      reply,
      sessionId: activeSessionId,
      language,
      category: resolvedCategory,
      isNewSession: isNew,
      timestamp: new Date().toISOString(),
    },
    meta: {
      usage,
      languageName: SUPPORTED_LANGUAGES[language].name,
      categoryLabel: resolvedCategory,
    },
  });
}

/**
 * GET /api/chat/session/:sessionId
 * Retrieve session metadata and message count.
 */
export async function getSession(req, res) {
  const { sessionId } = req.params;
  const summary = getSessionSummary(sessionId);

  if (!summary) {
    throw new AppError('Session not found or expired.', 404, 'SESSION_NOT_FOUND');
  }

  return res.status(200).json({
    success: true,
    data: summary,
  });
}

/**
 * DELETE /api/chat/session/:sessionId
 * Clear conversation memory for a session.
 */
export async function deleteSession(req, res) {
  const { sessionId } = req.params;
  const existed = clearSession(sessionId);

  return res.status(200).json({
    success: true,
    data: {
      sessionId,
      cleared: existed,
      message: existed ? 'Session memory cleared successfully.' : 'Session was not found.',
    },
  });
}

/**
 * GET /api/chat/languages
 * List supported languages.
 */
export async function listLanguages(_req, res) {
  return res.status(200).json({
    success: true,
    data: Object.values(SUPPORTED_LANGUAGES),
  });
}

/**
 * GET /api/chat/categories
 * List supported chat categories.
 */
export async function listCategories(_req, res) {
  const categories = Object.values(CHAT_CATEGORIES).map((id) => ({
    id,
    description: {
      general: 'General MediGuard assistant',
      health: 'Health & wellness questions',
      medicine: 'Medicine & drug safety questions',
      reminder: 'Medication reminders & adherence',
      emergency: 'Emergency guidance & first aid awareness',
    }[id],
  }));

  return res.status(200).json({
    success: true,
    data: categories,
  });
}

/**
 * GET /api/chat/status
 * Service health and configuration status.
 */
export async function getChatStatus(_req, res) {
  const gemini = getGeminiStatus();

  return res.status(200).json({
    success: true,
    data: {
      service: 'MediGuard AI Chat',
      status: gemini.configured ? 'ready' : 'misconfigured',
      gemini,
      activeSessions: getActiveSessionCount(),
      features: {
        languages: Object.keys(SUPPORTED_LANGUAGES),
        categories: Object.values(CHAT_CATEGORIES),
        conversationMemory: true,
        healthQuestions: true,
        medicineQuestions: true,
        reminderQuestions: true,
        emergencySuggestions: true,
      },
    },
  });
}
