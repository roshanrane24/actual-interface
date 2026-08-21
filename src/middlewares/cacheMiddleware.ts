import { Request, Response, NextFunction } from "express";
import { get, set } from "../utils/cache.js";

export const cacheMiddleware = (duration: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = "__express__" + req.originalUrl || req.url;
    const cachedBody = get(key);
    if (cachedBody) {
      res.send(cachedBody);
      return;
    } else {
      const originalSend = res.send;
      res.send = (body) => {
        set(key, body, duration);
        return originalSend.call(res, body);
      };
      next();
    }
  };
};
