import type { Request, Response, NextFunction } from 'express';

import { prisma } from '../config/database';
import { AppError } from '../utils/app-error';

export function authorize(...requiredPermissions: string[]) {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      if (!req.auth) {
        throw new AppError('Authentication required.', 401);
      }

      if (requiredPermissions.length === 0) {
        return next();
      }

     

      const user = await prisma.user.findUnique({
        where: {
          id: req.auth.userId,
        },
        select: {
          role: {
            select: {
              permissions: {
                select: {
                  permission: {
                    select: {
                      code: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!user?.role) {
        throw new AppError('User role not found.', 403);
      }

      const userPermissions = new Set(
        user.role.permissions.map(
          (item) => item.permission.code,
        ),
      );

      const hasPermission = requiredPermissions.every(
        (permission) => userPermissions.has(permission),
      );

      if (!hasPermission) {
        throw new AppError(
          'You do not have permission to perform this action.',
          403,
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
