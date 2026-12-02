import { prisma } from '../../config/database';
import { AppError } from '../../utils/app-error';
import type {
  CreateUnitInput,
  UpdateUnitInput,
} from './unit.validation';

interface UnitContext {
  dealerId: string;
}

// Create unit
export async function createUnit(
  context: UnitContext,
  input: CreateUnitInput,
) {
  const { dealerId } = context;

  const existingUnit = await prisma.unit.findFirst({
    where: {
      dealerId,
      OR: [
        { name: { equals: input.name, mode: 'insensitive' } },
        { code: { equals: input.code, mode: 'insensitive' } },
      ],
    },
    select: { id: true },
  });

  if (existingUnit) {
    throw new AppError(
      'A unit with this name or code already exists.',
      409,
    );
  }

  return prisma.unit.create({
    data: {
      dealerId,
      name: input.name,
      code: input.code,
      description: input.description,
    },
  });
}

// Get all units
export async function getUnits(context: UnitContext) {
  return prisma.unit.findMany({
    where: {
      dealerId: context.dealerId,
    },
    orderBy: [
      { name: 'asc' },
    ],
  });
}

// Get unit by ID
export async function getUnitById(
  context: UnitContext,
  unitId: string,
) {
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      dealerId: context.dealerId,
    },
  });

  if (!unit) {
    throw new AppError('Unit not found.', 404);
  }

  return unit;
}

// Update unit
export async function updateUnit(
  context: UnitContext,
  unitId: string,
  input: UpdateUnitInput,
) {
  const { dealerId } = context;

  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      dealerId,
    },
    select: { id: true },
  });

  if (!unit) {
    throw new AppError('Unit not found.', 404);
  }

  if (input.name !== undefined || input.code !== undefined) {
    const duplicateUnit = await prisma.unit.findFirst({
      where: {
        dealerId,
        id: { not: unitId },
        OR: [
          ...(input.name !== undefined
            ? [{ name: { equals: input.name, mode: 'insensitive' as const } }]
            : []),
          ...(input.code !== undefined
            ? [{ code: { equals: input.code, mode: 'insensitive' as const } }]
            : []),
        ],
      },
      select: { id: true },
    });

    if (duplicateUnit) {
      throw new AppError(
        'A unit with this name or code already exists.',
        409,
      );
    }
  }

  return prisma.unit.update({
    where: {
      dealerId_id: {
        dealerId,
        id: unitId,
      },
    },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.code !== undefined && { code: input.code }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.isActive !== undefined && {
        isActive: input.isActive,
      }),
    },
  });
}

// Delete unit
export async function deleteUnit(
  context: UnitContext,
  unitId: string,
) {
  const { dealerId } = context;

  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      dealerId,
    },
    select: { id: true },
  });

  if (!unit) {
    throw new AppError('Unit not found.', 404);
  }

  // Check whether the unit is assigned to any products.
  const productCount = await prisma.product.count({
    where: {
      dealerId,
      OR: [
        { baseUnitId: unitId },
        { purchaseUnitId: unitId },
        { salesUnitId: unitId },
      ],
    },
  });

  if (productCount > 0) {
    throw new AppError(
      'Cannot delete a unit assigned to products.',
      409,
    );
  }

  // Check whether the unit is used in unit conversions.
  const conversionCount = await prisma.unitConversion.count({
    where: {
      dealerId,
      OR: [
        { fromUnitId: unitId },
        { toUnitId: unitId },
      ],
    },
  });

  if (conversionCount > 0) {
    throw new AppError(
      'Cannot delete a unit used in unit conversions.',
      409,
    );
  }

  await prisma.unit.delete({
    where: {
      dealerId_id: {
        dealerId,
        id: unitId,
      },
    },
  });
}