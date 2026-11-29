import { PrismaClient } from "@prisma/client";
import { dealerPermissionRecords } from "./dealer-permissions";

const prisma = new PrismaClient();

const permissions = [
  // Dealer management
  {
    module: "dealers",
    action: "view",
    code: "platform.dealers.view",
    description: "View registered dealers",
  },
  {
    module: "dealers",
    action: "create",
    code: "platform.dealers.create",
    description: "Register new dealers",
  },
  {
    module: "dealers",
    action: "update",
    code: "platform.dealers.update",
    description: "Update dealer information",
  },
  {
    module: "dealers",
    action: "approve",
    code: "platform.dealers.approve",
    description: "Approve dealer registrations",
  },
  {
    module: "dealers",
    action: "suspend",
    code: "platform.dealers.suspend",
    description: "Suspend or reactivate dealers",
  },

  // Subscription management
  {
    module: "subscriptions",
    action: "view",
    code: "platform.subscriptions.view",
    description: "View dealer subscriptions",
  },
  {
    module: "subscriptions",
    action: "manage",
    code: "platform.subscriptions.manage",
    description: "Extend, discount and manage subscriptions",
  },

  // Payment management
  {
    module: "payments",
    action: "view",
    code: "platform.payments.view",
    description: "View subscription payments",
  },
  {
    module: "payments",
    action: "verify",
    code: "platform.payments.verify",
    description: "Verify subscription payments",
  },

  // Platform users
  {
    module: "users",
    action: "view",
    code: "platform.users.view",
    description: "View platform users",
  },
  {
    module: "users",
    action: "manage",
    code: "platform.users.manage",
    description: "Manage platform users",
  },

  // Platform administration
  {
    module: "settings",
    action: "manage",
    code: "platform.settings.manage",
    description: "Manage platform settings",
  },
  {
    module: "audit",
    action: "view",
    code: "platform.audit.view",
    description: "View platform audit logs",
  },
  {
    module: "backups",
    action: "manage",
    code: "platform.backups.manage",
    description: "Manage platform backups and restores",
  },
];

async function main() {
  console.log("Starting HisabPro database seed...");

  // Create or update global permissions.
  const allPermissions = [...permissions, ...dealerPermissionRecords];

  const createdPermissions = await Promise.all(
    allPermissions.map((permission) =>
      prisma.permission.upsert({
        where: { code: permission.code },
        update: {
          module: permission.module,
          action: permission.action,
          description: permission.description,
        },
        create: permission,
      }),
    ),
  );

  console.log(`Permissions synchronized: ${createdPermissions.length}`);

  // Find or create the global Super Admin role.
  let superAdminRole = await prisma.role.findFirst({
    where: {
      dealerId: null,
      name: "SUPER_ADMIN",
    },
  });

  if (superAdminRole) {
    superAdminRole = await prisma.role.update({
      where: { id: superAdminRole.id },
      data: {
        description: "Platform administrator with platform-wide access",
        isSystem: true,
      },
    });
  } else {
    superAdminRole = await prisma.role.create({
      data: {
        dealerId: null,
        name: "SUPER_ADMIN",
        description: "Platform administrator with platform-wide access",
        isSystem: true,
      },
    });
  }

  // Assign platform permissions to Super Admin.
  await prisma.rolePermission.createMany({
    data: createdPermissions.map((permission) => ({
      roleId: superAdminRole.id,
      permissionId: permission.id,
    })),
    skipDuplicates: true,
  });

  console.log("Super Admin role synchronized.");
  console.log("HisabPro database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
