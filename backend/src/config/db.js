import mongoose from 'mongoose';
import { getConfig } from './env.js';

let isConnectedToMongo = false;

/**
 * Checks whether a MongoDB URI already specifies a database name path
 * without ever printing or returning the URI itself.
 */
function hasExplicitDbName(uri) {
  try {
    const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
    const afterHost = withoutScheme.split('/').slice(1).join('/');
    const dbPart = afterHost.split('?')[0].trim();
    return Boolean(dbPart);
  } catch {
    return false;
  }
}

export async function connectDatabase() {
  const cfg = getConfig();
  const uri = cfg.mongoUri;

  // Sample mode is allowed ONLY when MONGODB_URI is intentionally absent in non-production local dev.
  if (!uri) {
    if (cfg.isProduction) {
      throw new Error(
        '[DB] MONGODB_URI is required in production mode. Refusing to fall back to in-memory storage.'
      );
    }
    console.log(
      '[DB] No MONGODB_URI configured in local dev — running in explicit sample-data mode (in-memory store).'
    );
    isConnectedToMongo = false;
    return { mode: 'sample', connected: false, databaseName: null };
  }

  // If MONGODB_URI IS configured, fail clearly on error — NEVER silently switch to sample mode!
  const options = {
    serverSelectionTimeoutMS: 7000,
    ...(hasExplicitDbName(uri) ? {} : { dbName: cfg.mongoDbName }),
  };

  try {
    await mongoose.connect(uri, options);
    await mongoose.connection.db.admin().command({ ping: 1 });
    isConnectedToMongo = true;
    const dbName = mongoose.connection.db.databaseName;
    console.log(`[DB] Connected to MongoDB Atlas database "${dbName}" successfully.`);
    return { mode: 'mongodb', connected: true, databaseName: dbName };
  } catch (err) {
    isConnectedToMongo = false;
    // Sanitize error message so no credentials ever leak into logs
    const safeMsg = String(err?.message || 'Connection failed').replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[REDACTED_URI]');
    throw new Error(`[DB] Failed to connect to configured MongoDB Atlas database (${safeMsg}). Refusing to fall back to sample mode.`);
  }
}

export function getDbMode() {
  return isConnectedToMongo && mongoose.connection.readyState === 1
    ? 'mongodb'
    : 'sample';
}

export function getDbInfo() {
  const connected = isConnectedToMongo && mongoose.connection.readyState === 1;
  return {
    mode: connected ? 'mongodb' : 'sample',
    connected,
    databaseName: connected ? mongoose.connection.db?.databaseName || null : null,
  };
}
