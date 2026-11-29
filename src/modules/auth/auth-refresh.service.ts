import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AppError } from '../../utils/app-error';
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from '../../utils/token';

function getRefreshTokenExpiry(): Date {
  const match = /^(\d+)([smhd])$/.exec(
    env.REFRESH_TOKEN_EXPIRES_IN,
  );

  if (!match) {
    throw new Error('Invalid REFRESH_TOKEN_EXPIRES_IN configuration.');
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

async function revokeSession(sessionId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      sessionId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function refreshAuthSession(
  rawRefreshToken: string,
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
  },
) {
  const tokenHash = hashRefreshToken(rawRefreshToken);

  const existingToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          dealer: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!existingToken) {
    throw new AppError('Invalid refresh token.', 401);
  }

  if (!existingToken.sessionId) {
    throw new AppError('Invalid session. Please log in again.', 401);
  }

  const sessionId = existingToken.sessionId;

  if (existingToken.revokedAt) {
    await revokeSession(sessionId);

    throw new AppError(
      'Refresh token reuse detected. Please log in again.',
      401,
    );
  }

  if (existingToken.expiresAt <= new Date()) {
    throw new AppError('Refresh token has expired.', 401);
  }

  const user = existingToken.user;

  if (user.status !== 'ACTIVE') {
    await revokeSession(sessionId);
    throw new AppError('Your account is not active.', 403);
  }

  if (user.userType !== 'SUPER_ADMIN') {
    if (
      !user.dealer ||
      ['SUSPENDED', 'INACTIVE'].includes(user.dealer.status)
    ) {
      await revokeSession(sessionId);
      throw new AppError('Business account is not active.', 403);
    }
  }

  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);
  const expiresAt = getRefreshTokenExpiry();

  const accessToken = generateAccessToken({
    userId: user.id,
    dealerId: user.dealerId,
    userType: user.userType,
    sessionId,
  });

  const rotationSucceeded = await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: existingToken.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (revoked.count !== 1) {
      return false;
    }

    await tx.refreshToken.create({
      data: {
        sessionId,
        userId: user.id,
        tokenHash: newTokenHash,
        expiresAt,
        userAgent: metadata?.userAgent ?? null,
        ipAddress: metadata?.ipAddress ?? null,
      },
    });

    return true;
  });

  if (!rotationSucceeded) {
    await revokeSession(sessionId);

    throw new AppError(
      'Refresh token has already been used. Please log in again.',
      401,
    );
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
    expiresAt,
  };
}
