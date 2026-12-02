import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';

const server = app.listen(env.port, async () => {
  console.log(`[MediGuard AI] Server running on http://localhost:${env.port}`);
  console.log(`[MediGuard AI] Environment: ${env.nodeEnv}`);
  console.log(`[MediGuard AI] Gemini model: ${env.geminiModel}`);
  console.log(`[MediGuard AI] Gemini configured: ${env.geminiApiKey ? 'yes' : 'NO — set GEMINI_API_KEY'}`);
  console.log(`[MediGuard AI] Chat API: http://localhost:${env.port}/api/chat`);
  console.log(`[MediGuard AI] Verify API: http://localhost:${env.port}/api/verify`);
  console.log(`[MediGuard AI] Medicines API: http://localhost:${env.port}/api/medicines`);
  console.log(`[MediGuard AI] Reports API: http://localhost:${env.port}/api/reports`);
  console.log(`[MediGuard AI] Notification API: http://localhost:${env.port}/api/notifications`);

  await connectDB();
});

process.on('SIGTERM', () => {
  console.log('[MediGuard AI] Shutting down...');
  server.close(() => process.exit(0));
});
