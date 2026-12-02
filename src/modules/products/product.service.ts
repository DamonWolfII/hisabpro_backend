import { Prisma } from "@prisma/client";

import { prisma } from "../../config/database";
import { AppError } from "../../utils/app-error";

import type {
  CreateProductInput,
  UpdateProductInput,
} from "./product.validation";

type ProductContext = {
  dealerId: string;
};

const productInclude = {
  category: {
    select: {
      id: true,
      name: true,
    },
  },
  baseUnit: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  purchaseUnit: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  salesUnit: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
};

async function validateProductRelations(
  dealerId: string,
  input: {
    categoryId?: string | null;
    baseUnitId?: string;
    purchaseUnitId?: string | null;
    salesUnitId?: string | null;
  },
) {
  if (input.categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: input.categoryId,
        dealerId,
      },
      select: {
        id: true,
      },
    });

    if (!category) {
      throw new AppError("Category not found.", 404);
    }
  }

  const unitIds = [
    input.baseUnitId,
    input.purchaseUnitId,
    input.salesUnitId,
  ].filter((id): id is string => Boolean(id));

  const uniqueUnitIds = [...new Set(unitIds)];

  if (uniqueUnitIds.length > 0) {
    const units = await prisma.unit.findMany({
      where: {
        dealerId,
        id: {
          in: uniqueUnitIds,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (units.length !== uniqueUnitIds.length) {
      throw new AppError(
        "One or more units were not found or are inactive.",
        404,
      );
    }
  }
}

function handleProductError(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw new AppError(
      "A product with this SKU or barcode already exists.",
      409,
    );
  }

  throw error;
}

async function findProduct(context: ProductContext, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      dealerId: context.dealerId,
    },
    include: productInclude,
  });

  if (!product) {
    throw new AppError("Product not found.", 404);
  }

  return product;
}

export async function createProduct(
  context: ProductContext,
  input: CreateProductInput,
) {
  await validateProductRelations(context.dealerId, {
    categoryId: input.categoryId,
    baseUnitId: input.baseUnitId,
    purchaseUnitId: input.purchaseUnitId,
    salesUnitId: input.salesUnitId,
  });

  try {
    return await prisma.product.create({
      data: {
        dealerId: context.dealerId,
        categoryId: input.categoryId,
        name: input.name,
        sku: input.sku,
        barcode: input.barcode,
        description: input.description,
        imageUrl: input.imageUrl,
        baseUnitId: input.baseUnitId,
        purchaseUnitId: input.purchaseUnitId,
        salesUnitId: input.salesUnitId,
        purchasePrice: input.purchasePrice,
        sellingPrice: input.sellingPrice,
        wholesalePrice: input.wholesalePrice,
        mrp: input.mrp,
        vatRate: input.vatRate,
        minStock: input.minStock,
      },
      include: productInclude,
    });
  } catch (error) {
    handleProductError(error);
  }
}

export async function getProducts(
  context: ProductContext,
  filters: {
    categoryId?: string;
    status?: "ACTIVE" | "INACTIVE" | "ARCHIVED";
    search?: string;
  },
) {
  return prisma.product.findMany({
    where: {
      dealerId: context.dealerId,
      ...(filters.categoryId && {
        categoryId: filters.categoryId,
      }),
      ...(filters.status && {
        status: filters.status,
      }),
      ...(filters.search && {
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
      }),
    },
    include: productInclude,
    orderBy: {
      name: "asc",
    },
  });
}

export async function getProductById(
  context: ProductContext,
  productId: string,
) {
  return findProduct(context, productId);
}

export async function updateProduct(
  context: ProductContext,
  productId: string,
  input: UpdateProductInput,
) {
  const existing = await findProduct(context, productId);

  await validateProductRelations(context.dealerId, {
    categoryId: input.categoryId,
    baseUnitId: input.baseUnitId,
    purchaseUnitId: input.purchaseUnitId,
    salesUnitId: input.salesUnitId,
  });

  try {
    return await prisma.product.update({
      where: {
        id: existing.id,
      },
      data: {
        categoryId: input.categoryId,
        name: input.name,
        sku: input.sku,
        barcode: input.barcode,
        description: input.description,
        imageUrl: input.imageUrl,
        baseUnitId: input.baseUnitId,
        purchaseUnitId: input.purchaseUnitId,
        salesUnitId: input.salesUnitId,
        purchasePrice: input.purchasePrice,
        sellingPrice: input.sellingPrice,
        wholesalePrice: input.wholesalePrice,
        mrp: input.mrp,
        vatRate: input.vatRate,
        minStock: input.minStock,
        status: input.status,
      },
      include: productInclude,
    });
  } catch (error) {
    handleProductError(error);
  }
}
