import mongoose from 'mongoose';

let isConnectedToMongo = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    console.log(
      '[DB] No MONGODB_URI configured — running in transparent sample-data mode (in-memory store).'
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
    console.warn(
      `[DB] MongoDB connection failed (${err.message}). Falling back to sample-data mode.`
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
