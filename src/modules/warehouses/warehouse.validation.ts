import { z } from "zod";

export const createWarehouseSchema = z.object({
  branchId: z.string().uuid("Invalid branch ID."),

  name: z
    .string()
    .trim()
    .min(2, "Warehouse name must contain at least 2 characters.")
    .max(100, "Warehouse name cannot exceed 100 characters."),

  code: z
    .string()
    .trim()
    .min(1, "Warehouse code is required.")
    .max(30, "Warehouse code cannot exceed 30 characters.")
    .transform((value) => value.toUpperCase()),

  address: z
    .string()
    .trim()
    .max(255, "Address cannot exceed 255 characters.")
    .optional(),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters.")
    .optional(),
});

export const updateWarehouseSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Warehouse name must contain at least 2 characters.")
      .max(100, "Warehouse name cannot exceed 100 characters.")
      .optional(),

    code: z
      .string()
      .trim()
      .min(1, "Warehouse code is required.")
      .max(30, "Warehouse code cannot exceed 30 characters.")
      .transform((value) => value.toUpperCase())
      .optional(),

    address: z
      .string()
      .trim()
      .max(255, "Address cannot exceed 255 characters.")
      .nullable()
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters.")
      .nullable()
      .optional(),

    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateWarehouseInput = z.infer<typeof createWarehouseSchema>;

export type UpdateWarehouseInput = z.infer<typeof updateWarehouseSchema>;
