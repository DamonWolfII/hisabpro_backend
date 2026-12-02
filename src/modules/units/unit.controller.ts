import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/app-error";
import { getDealerId } from "../../utils/tenant";
import {
  createUnit,
  getUnits,
  getUnitById,
  updateUnit,
  deleteUnit,
} from "./unit.service";
import { createUnitSchema, updateUnitSchema } from "./unit.validation";

function getUnitId(req: Request): string {
  const id = req.params.id;

  if (typeof id !== "string" || !id.trim()) {
    throw new AppError("Invalid unit ID.", 400);
  }

  return id;
}

// Create unit
export async function createUnitController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dealerId = getDealerId(req);
    const input = createUnitSchema.parse(req.body);

    const unit = await createUnit({ dealerId }, input);

    res.status(201).json({
      success: true,
      message: "Unit created successfully.",
      data: unit,
    });
  } catch (error) {
    next(error);
  }
}

// Get all units
export async function getUnitsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dealerId = getDealerId(req);

    const units = await getUnits({ dealerId });

    res.status(200).json({
      success: true,
      message: "Units retrieved successfully.",
      data: units,
    });
  } catch (error) {
    next(error);
  }
}

// Get unit by ID
export async function getUnitByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dealerId = getDealerId(req);
    const unitId = getUnitId(req);

    const unit = await getUnitById({ dealerId }, unitId);

    res.status(200).json({
      success: true,
      message: "Unit retrieved successfully.",
      data: unit,
    });
  } catch (error) {
    next(error);
  }
}

// Update unit
export async function updateUnitController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dealerId = getDealerId(req);
    const unitId = getUnitId(req);
    const input = updateUnitSchema.parse(req.body);

    const unit = await updateUnit({ dealerId }, unitId, input);

    res.status(200).json({
      success: true,
      message: "Unit updated successfully.",
      data: unit,
    });
  } catch (error) {
    next(error);
  }
}

// Delete unit
export async function deleteUnitController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const dealerId = getDealerId(req);
    const unitId = getUnitId(req);

    await deleteUnit({ dealerId }, unitId);

    res.status(200).json({
      success: true,
      message: "Unit deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
