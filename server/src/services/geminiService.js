import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { buildSystemPrompt } from '../prompts/templates.js';
import {
  getHistory,
  appendMessage,
  setHistory,
} from './memoryService.js';

let genAI = null;

const GENERATION_CONFIG = {
  temperature: 0.7,
  topP: 0.9,
  topK: 40,
  maxOutputTokens: 2048,
};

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
 * Create a model instance with category/language-specific system instruction.
 */
function getModel(systemInstruction) {
  const client = ensureClient();
  return client.getGenerativeModel({
    model: env.geminiModel,
    systemInstruction,
    generationConfig: GENERATION_CONFIG,
  });
}

/**
 * Map Gemini API errors to AppError.
 */
function handleGeminiError(err) {
  const message = err?.message ?? 'Unknown Gemini API error';

  if (message.includes('API key') || message.includes('API_KEY_INVALID')) {
    throw new AppError('Invalid Gemini API key.', 401, 'GEMINI_AUTH_ERROR');
  }

  if (message.includes('quota') || message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    throw new AppError('Gemini API rate limit exceeded. Please try again later.', 429, 'GEMINI_RATE_LIMIT');
  }

  if (message.includes('SAFETY') || message.includes('blocked')) {
    throw new AppError(
      'The response was blocked by safety filters. Please rephrase your question.',
      422,
      'GEMINI_SAFETY_BLOCK'
    );
  }

  if (message.includes('model') && message.includes('not found')) {
    throw new AppError(
      `Gemini model "${env.geminiModel}" is unavailable. Check GEMINI_MODEL in environment.`,
      502,
      'GEMINI_MODEL_ERROR'
    );
  }

  throw new AppError(`Gemini service error: ${message}`, 502, 'GEMINI_API_ERROR');
}

/**
 * Send a chat message with conversation memory.
 *
 * @param {object} params
 * @param {string} params.sessionId
 * @param {string} params.message - User message
 * @param {string} params.language - en | te | hi
 * @param {string} params.category - health | medicine | reminder | emergency | general
 * @param {object} [params.context] - Optional user health context
 * @returns {Promise<{ reply: string, usage: object|null }>}
 */
export async function generateChatReply({ sessionId, message, language, category, context = {} }) {
  const systemInstruction = buildSystemPrompt(language, category, context);
  const model = getModel(systemInstruction);

  try {
    const history = getHistory(sessionId);

    const chat = model.startChat({
      history,
    });

    const result = await chat.sendMessage(message);
    const response = result.response;
    const reply = response.text();

    if (!reply?.trim()) {
      throw new AppError('Gemini returned an empty response.', 502, 'GEMINI_EMPTY_RESPONSE');
    }

    // Persist updated history for conversation memory
    appendMessage(sessionId, 'user', message);
    appendMessage(sessionId, 'model', reply);

    // Sync full history from Gemini chat session (ensures format consistency)
    const updatedHistory = await chat.getHistory();
    setHistory(sessionId, updatedHistory);

    return {
      reply: reply.trim(),
      usage: response.usageMetadata ?? null,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    handleGeminiError(err);
  }
}

/**
 * Health check — verifies API key is set (does not call Gemini to save quota).
 */
export function getGeminiStatus() {
  return {
    configured: Boolean(env.geminiApiKey),
    model: env.geminiModel,
  };
}

/**
 * Reset the Gemini client (useful for testing or key rotation).
 */
export function resetGeminiClient() {
  genAI = null;
}
