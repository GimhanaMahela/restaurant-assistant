import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  logger.error({ err }, "Unhandled error");

  if (err.message.includes("API key")) {
    res.status(401).json({ error: "Invalid or missing API key configuration." });
    return;
  }

  res.status(500).json({
    error: "An internal error occurred.",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
}
