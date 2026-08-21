import dotenv from "dotenv";

dotenv.config();

export const cache = {
  type: process.env.CACHE_TYPE || "in-memory", // 'in-memory' or 'redis'
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT || 6379,
};

export const actual = {
  dataDir: process.env.ACTUAL_DATA_DIR || "./data",
  serverURL: process.env.ACTUAL_SERVER_URL || "http://localhost:11006",
  password: process.env.ACTUAL_SERVER_PASS || "password",
  syncId: process.env.ACTUAL_SYNC_ID || "sync-id",
  verbose: process.env.ACTUAL_VERBOSE === "true",
};
