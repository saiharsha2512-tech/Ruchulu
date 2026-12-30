import mongoose from 'mongoose';
import { getConfig } from './env.js';

let isConnectedToMongo = false;

export async function connectDatabase() {
  const cfg = getConfig();
  const uri = cfg.mongoUri;

  if (!uri) {
    if (cfg.isProduction) {
      throw new Error('[DB] MONGODB_URI is required in production mode. Refusing to fall back to memory store.');
    }
    console.log(
      '[DB] Local dev mode without MONGODB_URI — running in transparent sample-data mode (in-memory store).'
    );
    isConnectedToMongo = false;
    return { mode: 'sample', connected: false };
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnectedToMongo = true;
    console.log('[DB] Connected to MongoDB Atlas successfully.');
    return { mode: 'mongodb', connected: true };
  } catch (err) {
    if (cfg.isProduction) {
      throw new Error(`[DB] MongoDB connection failed in production (${err.message}). Exiting safely.`);
    }
    console.warn(
      `[DB] Dev MongoDB connection failed (${err.message}). Falling back to sample-data mode.`
    );
    isConnectedToMongo = false;
    return { mode: 'sample', connected: false, error: err.message };
  }
}

export function getDbMode() {
  return isConnectedToMongo && mongoose.connection.readyState === 1
    ? 'mongodb'
    : 'sample';
}
