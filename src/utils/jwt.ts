import jwt from 'jsonwebtoken';
import { getAuthConfig } from '../config/auth';
import { UnauthorizedError } from '../errors/AppError';

const ALGORITHM = 'HS256' as const;

export function signToken(userId: number): string {
  const { secret, expiresInSeconds } = getAuthConfig();
  return jwt.sign({ sub: String(userId) }, secret, {
    algorithm: ALGORITHM,
    expiresIn: expiresInSeconds,
  });
}

export function verifyToken(token: string): { userId: number } {
  const { secret } = getAuthConfig();

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Token expired');
    }
    throw new UnauthorizedError('Invalid token');
  }

  const userId = typeof payload === 'object' ? Number(payload.sub) : NaN;
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new UnauthorizedError('Invalid token');
  }

  return { userId };
}
