/**
 * Minimal placeholder auth middleware.
 *
 * The monolith's real middlewares/auth.ts wires requireAuth through
 * lib/identity-service.ts and a full policy/RBAC/audit engine (PEP, RBAC
 * provider, authorization audit log) shared by every AYZEN product —
 * genuinely platform-wide infrastructure, not Okass-owned. Vendoring it
 * would mean pulling in that whole engine just to satisfy one import, which
 * is exactly the "unrelated files" this extraction was asked to avoid.
 *
 * This stand-in does a plain JWT verify and sets req.user — enough for the
 * coaching/student/portal routes to compile and run standalone. If you're
 * deploying Okass next to the rest of the AYZEN platform, point this at
 * that platform's real auth/policy package instead of using this file.
 */
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthedRequest extends Request {
  user?: { userId: string; role?: string; email?: string };
}

const JWT_SECRET = process.env.OKAS_JWT_SECRET ?? process.env.JWT_SECRET ?? "";

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  if (!token || !JWT_SECRET) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; role?: string; email?: string };
    req.user = { userId: payload.sub, role: payload.role, email: payload.email };
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
}
