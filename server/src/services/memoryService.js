import { randomUUID } from 'crypto';
import { env } from '../config/env.js';

/** @type {Map<string, { id: string, history: Array<{role: string, parts: Array<{text: string}>}>, language: string, category: string, context: object, createdAt: number, updatedAt: number }>} */
const sessions = new Map();

/**
 * Create or retrieve a conversation session.
 * @param {string} [sessionId]
 * @returns {{ id: string, isNew: boolean, session: object }}
 */
export function getOrCreateSession(sessionId) {
  purgeExpiredSessions();

  if (sessionId && sessions.has(sessionId)) {
    const session = sessions.get(sessionId);
    session.updatedAt = Date.now();
    return { id: sessionId, isNew: false, session };
  }

  const id = randomUUID();
  const session = {
    id,
    history: [],
    language: 'en',
    category: 'general',
    context: {},
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  sessions.set(id, session);
  return { id, isNew: true, session };
}

/**
 * Update session metadata (language, category, context).
 */
export function updateSessionMeta(sessionId, { language, category, context } = {}) {
  const session = sessions.get(sessionId);
  if (!session) return null;

  if (language) session.language = language;
  if (category) session.category = category;
  if (context) session.context = { ...session.context, ...context };
  session.updatedAt = Date.now();
  return session;
}

/**
 * Append a message to session history.
 */
export function appendMessage(sessionId, role, text) {
  const session = sessions.get(sessionId);
  if (!session) return null;

  session.history.push({
    role,
    parts: [{ text }],
  });

  // Trim history to max length (keep pairs; always retain recent turns)
  const maxMessages = env.chatMaxHistory * 2;
  if (session.history.length > maxMessages) {
    session.history = session.history.slice(-maxMessages);
  }

  session.updatedAt = Date.now();
  return session.history;
}

/**
 * Get conversation history for Gemini chat.
 */
export function getHistory(sessionId) {
  const session = sessions.get(sessionId);
  return session?.history ?? [];
}

/**
 * Replace full history (used after Gemini response sync).
 */
export function setHistory(sessionId, history) {
  const session = sessions.get(sessionId);
  if (!session) return null;
  session.history = history;
  session.updatedAt = Date.now();
  return session;
}

/**
 * Clear a session's conversation memory.
 */
export function clearSession(sessionId) {
  return sessions.delete(sessionId);
}

/**
 * Get session summary for API responses.
 */
export function getSessionSummary(sessionId) {
  const session = sessions.get(sessionId);
  if (!session) return null;

  return {
    sessionId: session.id,
    language: session.language,
    category: session.category,
    messageCount: session.history.length,
    createdAt: new Date(session.createdAt).toISOString(),
    updatedAt: new Date(session.updatedAt).toISOString(),
  };
}

function purgeExpiredSessions() {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.updatedAt > env.chatSessionTtlMs) {
      sessions.delete(id);
    }
  }
}

export function getActiveSessionCount() {
  purgeExpiredSessions();
  return sessions.size;
}
