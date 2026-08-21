import { cache as cacheConfig } from "../config/index.js";

let cache: any;

if (cacheConfig.type === "redis") {
  // TODO: Implement Redis connection
  console.log("Using Redis cache");
} else {
  console.log("Using in-memory cache");
  cache = new Map();
}

export const getCacheStatus = () => {
  if (cacheConfig.type === "redis") {
    // TODO: Check Redis connection status
    return "disconnected";
  }
  return "connected";
};

export const get = (key: string) => {
  if (cacheConfig.type === "redis") {
    // TODO: Implement Redis get
  } else {
    return cache.get(key);
  }
};

export const set = (key: string, value: any, ttl: number) => {
  if (cacheConfig.type === "redis") {
    // TODO: Implement Redis set
  } else {
    cache.set(key, value);
    setTimeout(() => {
      cache.delete(key);
    }, ttl * 1000);
  }
};
