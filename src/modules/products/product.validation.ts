import { z } from "zod";

const productNameSchema = z
  .string()
  .trim()
  .min(2, "Product name must contain at least 2 characters.")
  .max(150, "Product name cannot exceed 150 characters.");

const skuSchema = z
  .string()
  .trim()
  .min(1, "SKU is required.")
  .max(50, "SKU cannot exceed 50 characters.")
  .transform((value) => value.toUpperCase());

const barcodeSchema = z
  .string()
  .trim()
  .min(1, "Barcode cannot be empty.")
  .max(50, "Barcode cannot exceed 50 characters.")
  .nullable()
  .optional();

const optionalTextSchema = (max: number, field: string) =>
  z
    .string()
    .trim()
    .max(max, `${field} cannot exceed ${max} characters.`)
    .nullable()
    .optional();

const priceSchema = z.coerce
  .number()
  .finite("Invalid numeric value.")
  .min(0, "Value cannot be negative.");

export const createProductSchema = z.object({
  categoryId: z.string().uuid("Invalid category ID.").nullable().optional(),

  name: productNameSchema,
  sku: skuSchema,
  barcode: barcodeSchema,

  description: optionalTextSchema(1000, "Description"),
  imageUrl: optionalTextSchema(2048, "Image URL"),

  baseUnitId: z.string().uuid("Invalid base unit ID."),
  purchaseUnitId: z
    .string()
    .uuid("Invalid purchase unit ID.")
    .nullable()
    .optional(),
  salesUnitId: z.string().uuid("Invalid sales unit ID.").nullable().optional(),

  purchasePrice: priceSchema.optional(),
  sellingPrice: priceSchema.optional(),
  wholesalePrice: priceSchema.optional(),
  mrp: priceSchema.optional(),

  vatRate: z.coerce
    .number()
    .finite("Invalid VAT rate.")
    .min(0, "VAT rate cannot be negative.")
    .max(100, "VAT rate cannot exceed 100%.")
    .optional(),

  minStock: priceSchema.optional(),
});

export const updateProductSchema = z
  .object({
    categoryId: z.string().uuid("Invalid category ID.").nullable().optional(),

    name: productNameSchema.optional(),
    sku: skuSchema.optional(),
    barcode: barcodeSchema,

    description: optionalTextSchema(1000, "Description"),
    imageUrl: optionalTextSchema(2048, "Image URL"),

    baseUnitId: z.string().uuid("Invalid base unit ID.").optional(),
    purchaseUnitId: z
      .string()
      .uuid("Invalid purchase unit ID.")
      .nullable()
      .optional(),
    salesUnitId: z
      .string()
      .uuid("Invalid sales unit ID.")
      .nullable()
      .optional(),

    purchasePrice: priceSchema.optional(),
    sellingPrice: priceSchema.optional(),
    wholesalePrice: priceSchema.optional(),
    mrp: priceSchema.optional(),

    vatRate: z.coerce
      .number()
      .finite("Invalid VAT rate.")
      .min(0, "VAT rate cannot be negative.")
      .max(100, "VAT rate cannot exceed 100%.")
      .optional(),

    minStock: priceSchema.optional(),

    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
