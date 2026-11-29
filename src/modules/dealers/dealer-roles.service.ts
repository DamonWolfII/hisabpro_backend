import { Prisma } from '@prisma/client';

type TransactionClient = Prisma.TransactionClient;

export async function createDealerDefaultRoles(
  tx: TransactionClient,
  dealerId: string,
) {
  // Fetch all dealer-level permissions.
  const permissions = await tx.permission.findMany({
    where: {
      code: {
        startsWith: 'dealer.',
      },
    },
  });

  if (permissions.length === 0) {
    throw new Error(
      'Dealer permissions are missing. Run the database seed first.',
    );
  }

  // OWNER receives every dealer-level permission.
  const ownerPermissions = permissions;

  // AUDITOR receives read-only permissions and report exports.
  const auditorPermissions = permissions.filter(
    (permission) =>
      permission.action === 'view' ||
      permission.code === 'dealer.reports.export',
  );

  // STAFF starts with no permissions.
  const staffPermissions: typeof permissions = [];

  // Create dealer-specific roles.
  const ownerRole = await tx.role.create({
    data: {
      dealerId,
      name: 'OWNER',
      description: 'Business owner with full dealer access',
      isSystem: true,
    },
  });

  const staffRole = await tx.role.create({
    data: {
      dealerId,
      name: 'STAFF',
      description: 'Staff role with permissions assigned by the owner',
      isSystem: true,
    },
  });

  const auditorRole = await tx.role.create({
    data: {
      dealerId,
      name: 'AUDITOR',
      description: 'Read-only access to business records and reports',
      isSystem: true,
    },
  });

  // Assign permissions to OWNER.
  await tx.rolePermission.createMany({
    data: ownerPermissions.map((permission) => ({
      roleId: ownerRole.id,
      permissionId: permission.id,
    })),
  });

  // Assign permissions to AUDITOR.
  await tx.rolePermission.createMany({
    data: auditorPermissions.map((permission) => ({
      roleId: auditorRole.id,
      permissionId: permission.id,
    })),
  });

  // STAFF intentionally receives no permissions by default.

  return {
    ownerRole,
    staffRole,
    auditorRole,
  };
}
