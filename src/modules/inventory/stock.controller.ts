import type { Request, Response } from "express";

import { AppError } from "../../utils/app-error";
import { getDealerId } from "../../utils/tenant";

import { openingStockSchema, stockQuerySchema } from "./stock.validation";

import { createOpeningStock, getWarehouseStocks } from "./stock.service";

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

export async function createOpeningStockController(
  req: Request,
  res: Response,
) {
  const input = openingStockSchema.parse(req.body);
  const context = getContext(req);

  const stock = await createOpeningStock(context, input);

  res.status(201).json({
    success: true,
    message: "Opening stock recorded successfully.",
    data: stock,
  });
}

export async function getWarehouseStocksController(
  req: Request,
  res: Response,
) {
  const context = getContext(req);
  const filters = stockQuerySchema.parse(req.query);

  const stocks = await getWarehouseStocks(context, filters);

  res.status(200).json({
    success: true,
    message: "Warehouse stocks retrieved successfully.",
    data: stocks,
  });
}
