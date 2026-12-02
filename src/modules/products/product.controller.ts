import type { Request, Response } from "express";

import { AppError } from "../../utils/app-error";
import { getDealerId } from "../../utils/tenant";

import { createProductSchema, updateProductSchema } from "./product.validation";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
} from "./product.service";

function getProductId(req: Request): string {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError("Invalid product ID.", 400);
  }

  return id;
}

function getContext(req: Request) {
  if (!req.auth) {
    throw new AppError("Authentication required.", 401);
  }

  return {
    dealerId: getDealerId(req),
  };
}

export async function createProductController(req: Request, res: Response) {
  const input = createProductSchema.parse(req.body);
  const context = getContext(req);

  const product = await createProduct(context, input);

  res.status(201).json({
    success: true,
    message: "Product created successfully.",
    data: product,
  });
}

export async function getProductsController(req: Request, res: Response) {
  const context = getContext(req);

  const categoryId = req.query.categoryId;
  const status = req.query.status;
  const search = req.query.search;

  if (categoryId !== undefined && typeof categoryId !== "string") {
    throw new AppError("Invalid category ID.", 400);
  }

  if (status !== undefined) {
    if (
      typeof status !== "string" ||
      !["ACTIVE", "INACTIVE", "ARCHIVED"].includes(status)
    ) {
      throw new AppError("Invalid product status.", 400);
    }
  }

  if (search !== undefined && typeof search !== "string") {
    throw new AppError("Invalid search query.", 400);
  }

  const products = await getProducts(context, {
    categoryId,
    status: status as "ACTIVE" | "INACTIVE" | "ARCHIVED" | undefined,
    search,
  });

  res.status(200).json({
    success: true,
    message: "Products retrieved successfully.",
    data: products,
  });
}

export async function getProductByIdController(req: Request, res: Response) {
  const context = getContext(req);
  const productId = getProductId(req);

  const product = await getProductById(context, productId);

  res.status(200).json({
    success: true,
    message: "Product retrieved successfully.",
    data: product,
  });
}

export async function updateProductController(req: Request, res: Response) {
  const input = updateProductSchema.parse(req.body);
  const context = getContext(req);
  const productId = getProductId(req);

  const product = await updateProduct(context, productId, input);

  res.status(200).json({
    success: true,
    message: "Product updated successfully.",
    data: product,
  });
}
