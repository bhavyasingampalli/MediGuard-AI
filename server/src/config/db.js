import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) return true;

  if (!env.mongodbUri) {
    console.warn('[db] MONGODB_URI is not set. Verification history will operate in memory mode.');
    return false;
  }

  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (err) {
    console.error('[db] MongoDB connection error:', err.message);
    console.warn('[db] Verification history falling back to in-memory store.');
    return false;
  }
}

export function getDBStatus() {
  return {
    connected: isConnected && mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    host: mongoose.connection.host || null,
  };
}
