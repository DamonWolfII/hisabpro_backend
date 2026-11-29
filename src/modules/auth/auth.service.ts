import { prisma } from '../../config/database';
import { AppError } from '../../utils/app-error';
import { verifyPassword } from '../../utils/password';
import type { LoginInput } from './auth.validation';

export async function loginUser(input: LoginInput) {
  const identifier = input.identifier.trim();

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: { equals: identifier, mode: 'insensitive' } },
        { phone: identifier },
      ],
    },
    include: {
      dealer: {
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
        },
      },
      role: {
        select: {
          id: true,
          name: true,
          isSystem: true,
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
      branchAccess: {
        select: {
          branch: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new AppError('Invalid email/phone or password.', 401);
  }

  const passwordIsValid = await verifyPassword(
    input.password,
    user.passwordHash,
  );

  if (!passwordIsValid) {
    throw new AppError('Invalid email/phone or password.', 401);
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError('Your account is not active.', 403);
  }

  // Super Admin accounts do not belong to a dealer.
  if (user.userType === 'SUPER_ADMIN') {
    if (user.dealerId !== null) {
      throw new AppError('Invalid account configuration.', 403);
    }
  } else {
    if (!user.dealer) {
      throw new AppError('Dealer account not found.', 403);
    }

    if (user.dealer.status === 'SUSPENDED') {
      throw new AppError('This business account is suspended.', 403);
    }

    if (user.dealer.status === 'INACTIVE') {
      throw new AppError('This business account is inactive.', 403);
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      userType: user.userType,
      status: user.status,
    },
    dealer: user.dealer,
    role: user.role
      ? {
          id: user.role.id,
          name: user.role.name,
          permissions: user.role.permissions.map(
            (item) => item.permission.code,
          ),
        }
      : null,
    branches: user.branchAccess.map((item) => item.branch),
  };
}
