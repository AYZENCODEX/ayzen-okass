/**
 * Minimal extract of the monolith's middlewares/security.ts: just the
 * sensitiveWriteLimiter the coaching routes use. The real file also wires
 * helmet, CORS, and a module-host-guard shared by the whole platform — not
 * Okass-specific, so not vendored here. Mount helmet/cors yourself in
 * server.ts if you need them.
 */
import type { Request, Response } from "express";
import rateLimit, { type Options } from "express-rate-limit";
import { logger } from "../lib/logger";

function envInt(name: string, fallback: number): number {
  const v = process.env[name];
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function makeLimiter(opts: Partial<Options> & { windowMs: number; limit: number; message: string }) {
  const { message, ...rest } = opts;
  return rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message, code: "RATE_LIMITED" },
    handler(req: Request, res: Response) {
      logger.warn({ ip: req.ip, path: req.path }, "[security] rate limit exceeded");
      res.status(429).json({ error: message, code: "RATE_LIMITED" });
    },
    ...rest,
  });
}

export const sensitiveWriteLimiter = makeLimiter({
  windowMs: envInt("RATE_LIMIT_WRITE_WINDOW_MS", 5 * 60 * 1000),
  limit: envInt("RATE_LIMIT_WRITE_MAX", 30),
  message: "Too many requests to this action. Please slow down.",
});
