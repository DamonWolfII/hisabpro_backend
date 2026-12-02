import type { Request, Response } from "express";
import { AppError } from "../../utils/app-error";
import { getDealerId } from "../../utils/tenant";

import {
  createWarehouseSchema,
  updateWarehouseSchema,
} from "./warehouse.validation";

import {
  createWarehouse,
  getWarehouses,
  getWarehouseById,
  updateWarehouse,
} from "./warehouse.service";

function getWarehouseId(req: Request): string {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError("Invalid warehouse ID.", 400);
  }

  return id;
}

function getContext(req: Request) {
  if (!req.auth) {
    throw new AppError("Authentication required.", 401);
  }

  return {
    dealerId: getDealerId(req),
    userId: req.auth.userId,
    userType: req.auth.userType,
  };
}

export async function createWarehouseController(req: Request, res: Response) {
  const input = createWarehouseSchema.parse(req.body);
  const context = getContext(req);

  const warehouse = await createWarehouse(context, input);

  res.status(201).json({
    success: true,
    message: "Warehouse created successfully.",
    data: warehouse,
  });
}

export async function getWarehousesController(req: Request, res: Response) {
  const context = getContext(req);

  const branchId = req.query.branchId;

  if (branchId !== undefined && typeof branchId !== "string") {
    throw new AppError("Invalid branch ID.", 400);
  }

  const warehouses = await getWarehouses(context, branchId);

  res.status(200).json({
    success: true,
    message: "Warehouses retrieved successfully.",
    data: warehouses,
  });
}

export async function getWarehouseByIdController(req: Request, res: Response) {
  const context = getContext(req);
  const warehouseId = getWarehouseId(req);

  const warehouse = await getWarehouseById(context, warehouseId);

  res.status(200).json({
    success: true,
    message: "Warehouse retrieved successfully.",
    data: warehouse,
  });
}

export async function updateWarehouseController(req: Request, res: Response) {
  const input = updateWarehouseSchema.parse(req.body);
  const context = getContext(req);
  const warehouseId = getWarehouseId(req);

  const warehouse = await updateWarehouse(context, warehouseId, input);

  res.status(200).json({
    success: true,
    message: "Warehouse updated successfully.",
    data: warehouse,
  });
}
