import { Prisma } from "@prisma/client";

import { prisma } from "../../config/database";
import { AppError } from "../../utils/app-error";

import type { OpeningStockInput } from "./stock.validation";

type StockContext = {
  dealerId: string;
  userId: string;
  userType: string;
};

export async function createOpeningStock(
  context: StockContext,
  input: OpeningStockInput,
) {
  const quantity = new Prisma.Decimal(input.quantity);
  const unitCost = new Prisma.Decimal(input.unitCost);
  const totalCost = quantity.mul(unitCost);

  return prisma.$transaction(async (tx) => {
    const warehouse = await tx.warehouse.findFirst({
      where: {
        id: input.warehouseId,
        dealerId: context.dealerId,
        status: "ACTIVE",
      },
      select: {
        id: true,
        branchId: true,
      },
    });

    if (!warehouse) {
      throw new AppError("Warehouse not found or inactive.", 404);
    }

    if (context.userType !== "OWNER") {
      const branchAssignment = await tx.userBranch.findFirst({
        where: {
          dealerId: context.dealerId,
          userId: context.userId,
          branchId: warehouse.branchId,
        },
        select: { userId: true },
      });

      if (!branchAssignment) {
        throw new AppError("You do not have access to this warehouse.", 403);
      }
    }

    const product = await tx.product.findFirst({
      where: {
        id: input.productId,
        dealerId: context.dealerId,
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    if (!product) {
      throw new AppError("Product not found or inactive.", 404);
    }

    const existingStock = await tx.warehouseStock.findUnique({
      where: {
        warehouseId_productId: {
          warehouseId: warehouse.id,
          productId: product.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (existingStock) {
      throw new AppError(
        "Stock already exists for this product in this warehouse.",
        409,
      );
    }

    const stock = await tx.warehouseStock.create({
      data: {
        dealerId: context.dealerId,
        warehouseId: warehouse.id,
        productId: product.id,
        quantity,
        averageCost: unitCost,
      },
    });

    await tx.stockMovement.create({
      data: {
        dealerId: context.dealerId,
        warehouseId: warehouse.id,
        productId: product.id,
        movementType: "OPENING_STOCK",
        quantity,
        quantityBefore: new Prisma.Decimal(0),
        quantityAfter: quantity,
        unitCost,
        totalCost,
        referenceType: "OPENING_STOCK",
        referenceId: stock.id,
        notes: input.notes,
      },
    });

    return stock;
  });
}

export async function getWarehouseStocks(
  context: StockContext,
  filters: {
    warehouseId?: string;
    productId?: string;
    search?: string;
    lowStockOnly?: boolean;
  },
) {
  // Validate the requested warehouse.
  const warehouse = filters.warehouseId
    ? await prisma.warehouse.findFirst({
        where: {
          id: filters.warehouseId,
          dealerId: context.dealerId,
          status: "ACTIVE",
        },
        select: {
          id: true,
          branchId: true,
        },
      })
    : null;

  if (filters.warehouseId && !warehouse) {
    throw new AppError("Warehouse not found or inactive.", 404);
  }

  // Check access to a specifically requested warehouse.
  if (warehouse && context.userType !== "OWNER") {
    const assignment = await prisma.userBranch.findFirst({
      where: {
        dealerId: context.dealerId,
        userId: context.userId,
        branchId: warehouse.branchId,
      },
      select: { userId: true },
    });

    if (!assignment) {
      throw new AppError("You do not have access to this warehouse.", 403);
    }
  }

  // Restrict staff to their assigned branches.
  let branchIds: string[] | undefined;

  if (context.userType !== "OWNER") {
    const assignments = await prisma.userBranch.findMany({
      where: {
        dealerId: context.dealerId,
        userId: context.userId,
      },
      select: {
        branchId: true,
      },
    });

    branchIds = assignments.map((assignment) => assignment.branchId);

    if (branchIds.length === 0) {
      return [];
    }
  }

  // Combine product filters without overwriting either condition.
  const productWhere: Prisma.ProductWhereInput = {};

  if (filters.search) {
    productWhere.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { sku: { contains: filters.search, mode: "insensitive" } },
      { barcode: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  if (filters.lowStockOnly) {
    productWhere.minStock = { gt: 0 };
  }

  const stocks = await prisma.warehouseStock.findMany({
    where: {
      dealerId: context.dealerId,

      ...(filters.warehouseId && {
        warehouseId: filters.warehouseId,
      }),

      ...(filters.productId && {
        productId: filters.productId,
      }),

      ...(Object.keys(productWhere).length > 0 && {
        product: {
          is: productWhere,
        },
      }),

      warehouse: {
        is: {
          status: "ACTIVE",
          ...(branchIds && {
            branchId: { in: branchIds },
          }),
        },
      },
    },
    include: {
      warehouse: {
        select: {
          id: true,
          name: true,
          code: true,
          branchId: true,
        },
      },
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          barcode: true,
          minStock: true,
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const filteredStocks = filters.lowStockOnly
    ? stocks.filter((stock) => stock.quantity.lte(stock.product.minStock))
    : stocks;

  return filteredStocks.map((stock) => ({
    ...stock,
    totalValue: stock.quantity.mul(stock.averageCost),
    isLowStock:
      stock.product.minStock.greaterThan(0) &&
      stock.quantity.lte(stock.product.minStock),
  }));
}
