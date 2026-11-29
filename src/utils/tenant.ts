import type { Request } from 'express';

import { AppError } from './app-error';

export function getDealerId(req: Request): string {
  const dealerId = req.auth?.dealerId;

  if (!dealerId) {
    throw new AppError(
      'Dealer context is required for this operation.',
      403,
    );
  }

  return dealerId;
}
