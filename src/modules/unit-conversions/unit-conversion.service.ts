import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database";
import { AppError } from "../../utils/app-error";
import type {
  CreateUnitConversionInput,
  UpdateUnitConversionInput,
} from "./unit-conversion.validation";

type ConversionContext = {
  dealerId: string;
};

const conversionInclude = {
  fromUnit: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  toUnit: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
};

export async function createUnitConversion(
  context: ConversionContext,
  input: CreateUnitConversionInput,
) {
  const { dealerId } = context;

  const [fromUnit, toUnit] = await Promise.all([
    prisma.unit.findFirst({
      where: {
        id: input.fromUnitId,
        dealerId,
        isActive: true,
      },
    }),
    prisma.unit.findFirst({
      where: {
        id: input.toUnitId,
        dealerId,
        isActive: true,
      },
    }),
  ]);

  if (!fromUnit || !toUnit) {
    throw new AppError(
      "One or both units were not found or are inactive.",
      404,
    );
  }

  try {
    return await prisma.unitConversion.create({
      data: {
        dealerId,
        fromUnitId: input.fromUnitId,
        toUnitId: input.toUnitId,
        factor: new Prisma.Decimal(input.factor),
      },
      include: conversionInclude,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError("This unit conversion already exists.", 409);
    }

    throw error;
  }
}

export async function getUnitConversions(context: ConversionContext) {
  return prisma.unitConversion.findMany({
    where: {
      dealerId: context.dealerId,
    },
    include: conversionInclude,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUnitConversionById(
  context: ConversionContext,
  conversionId: string,
) {
  const conversion = await prisma.unitConversion.findFirst({
    where: {
      id: conversionId,
      dealerId: context.dealerId,
    },
    include: conversionInclude,
  });

  if (!conversion) {
    throw new AppError("Unit conversion not found.", 404);
  }

  return conversion;
}

export async function updateUnitConversion(
  context: ConversionContext,
  conversionId: string,
  input: UpdateUnitConversionInput,
) {
  const existing = await prisma.unitConversion.findFirst({
    where: {
      id: conversionId,
      dealerId: context.dealerId,
    },
  });

  if (!existing) {
    throw new AppError("Unit conversion not found.", 404);
  }

  return prisma.unitConversion.update({
    where: {
      id: existing.id,
    },
    data: {
      factor: new Prisma.Decimal(input.factor),
    },
    include: conversionInclude,
  });
}

export async function deleteUnitConversion(
  context: ConversionContext,
  conversionId: string,
) {
  const existing = await prisma.unitConversion.findFirst({
    where: {
      id: conversionId,
      dealerId: context.dealerId,
    },
  });

  if (!existing) {
    throw new AppError("Unit conversion not found.", 404);
  }

  await prisma.unitConversion.delete({
    where: {
      id: existing.id,
    },
  });

  return {
    message: "Unit conversion deleted successfully.",
  };
}
