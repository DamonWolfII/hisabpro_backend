import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/app-error";
import { getDealerId } from "../../utils/tenant";
import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "./category.service";

import {
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation";

function getCategoryId(req: Request): string {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    throw new AppError("Invalid category ID.", 400);
  }

  return id;
}

export async function createCategoryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = createCategorySchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid category data.",
        400,
      );
    }

    const category = await createCategory(
      { dealerId: getDealerId(req) },
      parsed.data,
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategoriesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await getCategories({
      dealerId: getDealerId(req),
    });

    res.status(200).json({
      success: true,
      message: "Categories retrieved successfully.",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategoryByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await getCategoryById(
      { dealerId: getDealerId(req) },
      getCategoryId(req),
    );

    res.status(200).json({
      success: true,
      message: "Category retrieved successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCategoryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = updateCategorySchema.safeParse(req.body);

    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid category data.",
        400,
      );
    }

    const category = await updateCategory(
      { dealerId: getDealerId(req) },
      getCategoryId(req),
      parsed.data,
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategoryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await deleteCategory({ dealerId: getDealerId(req) }, getCategoryId(req));

    res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
