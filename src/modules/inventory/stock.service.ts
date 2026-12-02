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
      },
    });

    if (!warehouse) {
      throw new AppError("Warehouse not found or inactive.", 404);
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
  const warehouse = filters.warehouseId
    ? await prisma.warehouse.findFirst({
        where: {
          id: filters.warehouseId,
          dealerId: context.dealerId,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      })
    : null;

  if (filters.warehouseId && !warehouse) {
    throw new AppError("Warehouse not found or inactive.", 404);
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

      ...(filters.search && {
        product: {
          is: {
            OR: [
              {
                name: {
                  contains: filters.search,
                  mode: "insensitive",
                },
              },
              {
                sku: {
                  contains: filters.search,
                  mode: "insensitive",
                },
              },
              {
                barcode: {
                  contains: filters.search,
                  mode: "insensitive",
                },
              },
            ],
          },
        },
      }),

      ...(filters.lowStockOnly && {
        product: {
          is: {
            minStock: {
              gt: 0,
            },
          },
        },
      }),
    },
    include: {
      warehouse: {
        select: {
          id: true,
          name: true,
          code: true,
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
