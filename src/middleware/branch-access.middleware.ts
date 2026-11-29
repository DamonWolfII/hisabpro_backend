import type { Request, Response, NextFunction } from 'express';

import { prisma } from '../config/database';
import { AppError } from '../utils/app-error';

export function requireBranchAccess(
  getBranchId: (req: Request) => string | undefined,
) {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        throw new AppError('Authentication required.', 401);
      }

      const branchId = getBranchId(req);

      if (!branchId) {
        throw new AppError('Branch ID is required.', 400);
      }

      if (!req.auth.dealerId) {
        throw new AppError('Dealer context is required.', 403);
      }

      const branch = await prisma.branch.findFirst({
        where: {
          id: branchId,
          dealerId: req.auth.dealerId,
          status: 'ACTIVE',
        },
        select: {
          id: true,
        },
      });

      if (!branch) {
        throw new AppError('Branch not found or inactive.', 404);
      }

      if (req.auth.userType !== 'OWNER') {
        const assignment = await prisma.userBranch.findFirst({
          where: {
            dealerId: req.auth.dealerId,
            userId: req.auth.userId,
            branchId: branch.id,
          },
          select: {
            userId: true,
          },
        });

        if (!assignment) {
          throw new AppError(
            'You do not have access to this branch.',
            403,
          );
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
