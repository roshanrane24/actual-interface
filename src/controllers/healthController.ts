import { Request, Response } from "express";
import { checkHealth } from "../services/healthService.js";

export const getHealth = async (req: Request, res: Response) => {
  const health = await checkHealth();
  res.status(200).json(health);
};
