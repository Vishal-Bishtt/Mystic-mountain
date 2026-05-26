import mongoose from "mongoose";
import { logger } from "@/lib/logger";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env or .env.local");
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface MongooseGlobal {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseGlobal: MongooseGlobal;
}

let cached = globalThis.mongooseGlobal;

if (!cached) {
  cached = globalThis.mongooseGlobal = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    logger.debug("Mongoose database connection retrieved from global cache cache-hit");
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    logger.info("Initializing new Mongoose database connection pool...");
    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((m) => {
      logger.info("Mongoose database connection pool established successfully.");
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    logger.error("Failed to connect to Mongoose database pool:", e instanceof Error ? { message: e.message } : undefined);
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
