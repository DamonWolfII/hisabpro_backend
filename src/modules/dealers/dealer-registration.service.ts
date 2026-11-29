import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';

import { prisma } from '../../config/database';
import { AppError } from '../../utils/app-error';
import { hashPassword } from '../../utils/password';
import type { RegisterDealerInput } from '../auth/auth.validation';
import { createDealerDefaultRoles } from './dealer-roles.service';

function generateDealerSlug(name: string): string {
  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

  return `${baseSlug || 'dealer'}-${randomUUID().slice(0, 8)}`;
}

export async function registerDealer(input: RegisterDealerInput) {
  // Hash before opening the database transaction.
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.$transaction(
      async (tx) => {
        // 1. Create dealer.
        const dealer = await tx.dealer.create({
          data: {
            name: input.dealerName,
            slug: generateDealerSlug(input.dealerName),
            businessType: input.businessType,
            panNumber: input.panNumber ?? null,
            vatNumber: input.vatNumber ?? null,
            email: input.email ?? null,
            phone: input.phone,
            address: input.address ?? null,
            status: 'PENDING',
            ownerUserId: null,
          },
        });

        // 2. Create dealer-specific default roles.
        const roles = await createDealerDefaultRoles(
          tx,
          dealer.id,
        );

        // 3. Create owner account.
        const owner = await tx.user.create({
          data: {
            dealerId: dealer.id,
            roleId: roles.ownerRole.id,
            fullName: input.ownerName,
            email: input.ownerEmail ?? null,
            phone: input.ownerPhone,
            passwordHash,
            userType: 'OWNER',
            status: 'ACTIVE',
          },
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            userType: true,
            status: true,
          },
        });

        // 4. Link the owner to the dealer.
        await tx.dealer.update({
          where: {
            id: dealer.id,
          },
          data: {
            ownerUserId: owner.id,
          },
        });

        // 5. Create the main branch.
        const branch = await tx.branch.create({
          data: {
            dealerId: dealer.id,
            name: input.branchName,
            code: input.branchCode,
            isMain: true,
            status: 'ACTIVE',
          },
        });

        // 6. Assign owner access to the main branch.
        await tx.userBranch.create({
          data: {
            dealerId: dealer.id,
            userId: owner.id,
            branchId: branch.id,
          },
        });

        // Return safe registration information.
        return {
          dealer: {
            id: dealer.id,
            name: dealer.name,
            slug: dealer.slug,
            status: dealer.status,
            businessType: dealer.businessType,
          },
          owner,
          mainBranch: {
            id: branch.id,
            name: branch.name,
            code: branch.code,
          },
          roles: {
            owner: roles.ownerRole.id,
            staff: roles.staffRole.id,
            auditor: roles.auditorRole.id,
          },
        };
      },
      {
        maxWait: 5000,
        timeout: 15000,
      },
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new AppError(
        'An account or business record with these unique details already exists.',
        409,
      );
    }

    throw error;
  }
}
