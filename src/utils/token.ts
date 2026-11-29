import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';

import { env } from '../config/env';

export interface TokenPayload {
  userId: string;
  dealerId: string | null;
  userType: 'SUPER_ADMIN' | 'OWNER' | 'STAFF' | 'AUDITOR';
  sessionId: string;
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'hisabpro-api',
    audience: 'hisabpro-client',
  });
}

export function generateRefreshToken(): string {
  return randomBytes(64).toString('hex');
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: 'hisabpro-api',
    audience: 'hisabpro-client',
  }) as TokenPayload;
}
