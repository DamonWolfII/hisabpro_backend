import type { Request, Response } from "express";
import { getDealerId } from "../../utils/tenant";
import { AppError } from "../../utils/app-error";

import {
  createUnitConversionSchema,
  updateUnitConversionSchema,
} from "./unit-conversion.validation";

import {
  createUnitConversion,
  getUnitConversions,
  getUnitConversionById,
  updateUnitConversion,
  deleteUnitConversion,
} from "./unit-conversion.service";

function getConversionId(req: Request): string {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError("Invalid unit conversion ID.", 400);
  }

  return id;
}

export async function createUnitConversionController(
  req: Request,
  res: Response,
) {
  const input = createUnitConversionSchema.parse(req.body);
  const dealerId = getDealerId(req);

  const conversion = await createUnitConversion({ dealerId }, input);

  res.status(201).json({
    success: true,
    message: "Unit conversion created successfully.",
    data: conversion,
  });
}

export async function getUnitConversionsController(
  req: Request,
  res: Response,
) {
  const dealerId = getDealerId(req);

  const conversions = await getUnitConversions({ dealerId });

  res.status(200).json({
    success: true,
    message: "Unit conversions retrieved successfully.",
    data: conversions,
  });
}

export async function getUnitConversionByIdController(
  req: Request,
  res: Response,
) {
  const dealerId = getDealerId(req);
  const conversionId = getConversionId(req);

  const conversion = await getUnitConversionById({ dealerId }, conversionId);

  res.status(200).json({
    success: true,
    message: "Unit conversion retrieved successfully.",
    data: conversion,
  });
}

export async function updateUnitConversionController(
  req: Request,
  res: Response,
) {
  const input = updateUnitConversionSchema.parse(req.body);
  const dealerId = getDealerId(req);
  const conversionId = getConversionId(req);

  const conversion = await updateUnitConversion(
    { dealerId },
    conversionId,
    input,
  );

  res.status(200).json({
    success: true,
    message: "Unit conversion updated successfully.",
    data: conversion,
  });
}

export async function deleteUnitConversionController(
  req: Request,
  res: Response,
) {
  const dealerId = getDealerId(req);
  const conversionId = getConversionId(req);

  const result = await deleteUnitConversion({ dealerId }, conversionId);

  res.status(200).json({
    success: true,
    ...result,
  });
}
