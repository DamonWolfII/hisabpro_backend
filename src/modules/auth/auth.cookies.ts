import type { Response, CookieOptions } from 'express';

import { env } from '../../config/env';

export const REFRESH_COOKIE_NAME = 'hisabpro_refresh';

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
};

export function setRefreshTokenCookie(
  res: Response,
  refreshToken: string,
  expiresAt: Date,
): void {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...refreshCookieOptions,
    maxAge: Math.max(0, expiresAt.getTime() - Date.now()),
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
}
