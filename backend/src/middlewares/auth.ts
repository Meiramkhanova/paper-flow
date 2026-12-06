import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/AppError";
import { verifyToken } from "../utils/jwt";

export type AuthContext = { userId: number };

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

const BEARER_PREFIX = "Bearer ";

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith(BEARER_PREFIX)) {
    next(new UnauthorizedError("Authentication required"));
    return;
  }

  try {
    const token = header.slice(BEARER_PREFIX.length).trim();
    req.auth = verifyToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith(BEARER_PREFIX)) {
    next();
    return;
  }

  try {
    const token = header.slice(BEARER_PREFIX.length).trim();
    req.auth = verifyToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function currentUserId(req: Request): number {
  if (!req.auth) {
    throw new UnauthorizedError("Authentication required");
  }
  return req.auth.userId;
}
