import { z } from "zod";

export const createUnitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Unit name must contain at least 2 characters.")
    .max(50, "Unit name cannot exceed 50 characters."),

  code: z
    .string()
    .trim()
    .min(1, "Unit code is required.")
    .max(20, "Unit code cannot exceed 20 characters.")
    .transform((value) => value.toUpperCase()),

  description: z
    .string()
    .trim()
    .max(255, "Description cannot exceed 255 characters.")
    .optional(),
});

export const updateUnitSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Unit name must contain at least 2 characters.")
      .max(50, "Unit name cannot exceed 50 characters.")
      .optional(),

    code: z
      .string()
      .trim()
      .min(1, "Unit code is required.")
      .max(20, "Unit code cannot exceed 20 characters.")
      .transform((value) => value.toUpperCase())
      .optional(),

    description: z
      .string()
      .trim()
      .max(255, "Description cannot exceed 255 characters.")
      .nullable()
      .optional(),

    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateUnitInput = z.infer<typeof createUnitSchema>;
export type UpdateUnitInput = z.infer<typeof updateUnitSchema>;
