import { z } from "zod";

// Decimal(18, 4): maximum 14 integer digits and 4 decimal places.
const decimalSchema = z
  .union([z.string(), z.number()])
  .transform(String)
  .refine(
    (value) => /^\d{1,14}(\.\d{1,4})?$/.test(value),
    "Enter a valid number with up to 4 decimal places.",
  );

const positiveQuantitySchema = decimalSchema.refine(
  (value) => Number(value) > 0,
  "Quantity must be greater than zero.",
);

const nonNegativeCostSchema = decimalSchema.refine(
  (value) => Number(value) >= 0,
  "Unit cost cannot be negative.",
);

export const openingStockSchema = z.object({
  warehouseId: z.string().uuid("Invalid warehouse ID."),

  productId: z.string().uuid("Invalid product ID."),

  quantity: positiveQuantitySchema,

  unitCost: nonNegativeCostSchema,

  notes: z
    .string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters.")
    .optional(),
});
export const stockQuerySchema = z.object({
  warehouseId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  search: z.string().trim().min(1).optional(),
  lowStockOnly: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

export const stockMovementQuerySchema = z.object({
  warehouseId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),

  movementType: z
    .enum([
      "OPENING_STOCK",
      "PURCHASE_IN",
      "PURCHASE_RETURN_OUT",
      "SALE_OUT",
      "SALES_RETURN_IN",
      "ADJUSTMENT_IN",
      "ADJUSTMENT_OUT",
      "TRANSFER_IN",
      "TRANSFER_OUT",
      "DAMAGE_OUT",
      "EXPIRED_OUT",
    ])
    .optional(),

  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type StockMovementQueryInput = z.infer<typeof stockMovementQuerySchema>;

export type StockQueryInput = z.infer<typeof stockQuerySchema>;
export type OpeningStockInput = z.infer<typeof openingStockSchema>;
