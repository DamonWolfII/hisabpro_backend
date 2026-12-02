import { z } from 'zod';

// Decimal(18, 4): maximum 14 integer digits and 4 decimal places.
const decimalSchema = z.union([
  z.string(),
  z.number(),
])
  .transform(String)
  .refine(
    (value) => /^\d{1,14}(\.\d{1,4})?$/.test(value),
    'Enter a valid number with up to 4 decimal places.',
  );

const positiveQuantitySchema = decimalSchema.refine(
  (value) => Number(value) > 0,
  'Quantity must be greater than zero.',
);

const nonNegativeCostSchema = decimalSchema.refine(
  (value) => Number(value) >= 0,
  'Unit cost cannot be negative.',
);

export const openingStockSchema = z.object({
  warehouseId: z.string().uuid('Invalid warehouse ID.'),

  productId: z.string().uuid('Invalid product ID.'),

  quantity: positiveQuantitySchema,

  unitCost: nonNegativeCostSchema,

  notes: z.string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters.')
    .optional(),
});

export type OpeningStockInput = z.infer<
  typeof openingStockSchema
>;
