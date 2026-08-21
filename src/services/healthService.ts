import { getCacheStatus } from "../utils/cache.js";
import { actualAPI } from "../actual/index.js";

export const checkHealth = async () => {
  const cacheStatus = getCacheStatus();
  return {
    status: "ok",
    cache: cacheStatus,
    actual: actualAPI.getStatus(),
  };
};
