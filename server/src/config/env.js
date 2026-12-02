import dotenv from 'dotenv';

dotenv.config();

const required = ['GEMINI_API_KEY'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`[env] Warning: ${key} is not set. Chat endpoints will fail until configured.`);
  }
}

export const env = {
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-2.0-flash',
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  corsOrigins: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [],
  chatMaxHistory: Number(process.env.CHAT_MAX_HISTORY) || 20,
  chatSessionTtlMs: Number(process.env.CHAT_SESSION_TTL_MS) || 24 * 60 * 60 * 1000,
  mongodbUri: process.env.MONGODB_URI ?? '',
  jwtSecret: process.env.JWT_SECRET || 'mediguard_jwt_super_secret_key_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

export const isProduction = env.nodeEnv === 'production';
