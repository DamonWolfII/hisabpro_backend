import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/app-error';
import type {
  CreateWarehouseInput,
  UpdateWarehouseInput,
} from './warehouse.validation';

type WarehouseContext = {
  dealerId: string;
  userId: string;
  userType: string;
};

const warehouseInclude = {
  branch: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
};

async function validateBranchAccess(
  context: WarehouseContext,
  branchId: string,
) {
  const branch = await prisma.branch.findFirst({
    where: {
      id: branchId,
      dealerId: context.dealerId,
      status: 'ACTIVE',
    },
    select: {
      id: true,
    },
  });

  if (!branch) {
    throw new AppError('Branch not found or inactive.', 404);
  }

  if (context.userType !== 'OWNER') {
    const assignment = await prisma.userBranch.findFirst({
      where: {
        dealerId: context.dealerId,
        userId: context.userId,
        branchId,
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

  return branch;
}

async function findWarehouse(
  context: WarehouseContext,
  warehouseId: string,
) {
  const warehouse = await prisma.warehouse.findFirst({
    where: {
      id: warehouseId,
      dealerId: context.dealerId,
    },
    include: warehouseInclude,
  });

  if (!warehouse) {
    throw new AppError('Warehouse not found.', 404);
  }

  await validateBranchAccess(context, warehouse.branchId);

  return warehouse;
}

export async function createWarehouse(
  context: WarehouseContext,
  input: CreateWarehouseInput,
) {
  await validateBranchAccess(context, input.branchId);

  try {
    return await prisma.warehouse.create({
      data: {
        dealerId: context.dealerId,
        branchId: input.branchId,
        name: input.name,
        code: input.code,
        address: input.address,
        description: input.description,
      },
      include: warehouseInclude,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new AppError(
        'A warehouse with this code already exists in this branch.',
        409,
      );
    }

    throw error;
  }
}

export async function getWarehouses(
  context: WarehouseContext,
  branchId?: string,
) {
  if (branchId) {
    await validateBranchAccess(context, branchId);
  }

  const where: Prisma.WarehouseWhereInput = {
    dealerId: context.dealerId,
  };

  if (branchId) {
    where.branchId = branchId;
  } else if (context.userType !== 'OWNER') {
    const assignments = await prisma.userBranch.findMany({
      where: {
        dealerId: context.dealerId,
        userId: context.userId,
      },
      select: {
        branchId: true,
      },
    });

    const branchIds = assignments.map(
      (assignment) => assignment.branchId,
    );

    where.branchId = {
      in: branchIds,
    };

    where.branch = {
      is: {
        status: 'ACTIVE',
      },
    };
  }

  return prisma.warehouse.findMany({
    where,
    include: warehouseInclude,
    orderBy: [
      { branch: { name: 'asc' } },
      { name: 'asc' },
    ],
  });
}

export async function getWarehouseById(
  context: WarehouseContext,
  warehouseId: string,
) {
  return findWarehouse(context, warehouseId);
}

export async function updateWarehouse(
  context: WarehouseContext,
  warehouseId: string,
  input: UpdateWarehouseInput,
) {
  const existing = await findWarehouse(context, warehouseId);

  try {
    return await prisma.warehouse.update({
      where: {
        id: existing.id,
      },
      data: {
        name: input.name,
        code: input.code,
        address: input.address,
        description: input.description,
        status: input.status,
      },
      include: warehouseInclude,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new AppError(
        'A warehouse with this code already exists in this branch.',
        409,
      );
    }

    throw error;
  }
}
