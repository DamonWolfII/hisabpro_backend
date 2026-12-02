import { z } from "zod";

const conversionFactorSchema = z
  .number()
  .finite()
  .positive("Conversion factor must be greater than zero.")
  .max(999999999999.999999, "Conversion factor exceeds the allowed limit.");

export const createUnitConversionSchema = z
  .object({
    fromUnitId: z.string().uuid("Invalid source unit ID."),
    toUnitId: z.string().uuid("Invalid destination unit ID."),
    factor: conversionFactorSchema,
  })
  .refine((data) => data.fromUnitId !== data.toUnitId, {
    message: "Source and destination units must be different.",
    path: ["toUnitId"],
  });

export const updateUnitConversionSchema = z
  .object({
    factor: conversionFactorSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateUnitConversionInput = z.infer<
  typeof createUnitConversionSchema
>;

export type UpdateUnitConversionInput = z.infer<
  typeof updateUnitConversionSchema
>;
