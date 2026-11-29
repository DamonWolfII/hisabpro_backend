import { randomUUID } from 'node:crypto';

import { prisma } from '../../config/database';
import { env } from '../../config/env';
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from '../../utils/token';

import type { TokenPayload } from '../../utils/token';

function getRefreshTokenExpiry(): Date {
  const value = env.REFRESH_TOKEN_EXPIRES_IN;
  const match = /^(\d+)([smhd])$/.exec(value);

  if (!match) {
    throw new Error(
      'Invalid REFRESH_TOKEN_EXPIRES_IN configuration.',
    );
  }

  const amount = Number(match[1]);
  const unit = match[2];

  const milliseconds = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  }[unit as 's' | 'm' | 'h' | 'd'];

  return new Date(Date.now() + amount * milliseconds);
}

export async function createAuthSession(user: {
  id: string;
  dealerId: string | null;
  userType: TokenPayload['userType'];
  userAgent?: string;
  ipAddress?: string;
}) {
  const sessionId = randomUUID();
  const refreshToken = generateRefreshToken();

  const session = await prisma.refreshToken.create({
    data: {
      sessionId,
      userId: user.id,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: getRefreshTokenExpiry(),
      userAgent: user.userAgent ?? null,
      ipAddress: user.ipAddress ?? null,
    },
  });

  const accessToken = generateAccessToken({
    userId: user.id,
    dealerId: user.dealerId,
    userType: user.userType,
    sessionId,
  });

  return {
    accessToken,
    refreshToken,
    expiresAt: session.expiresAt,
    sessionId,
  };
}
