import { z } from "zod";

export const registerDealerSchema = z.object({
  dealerName: z.string().trim().min(2).max(150),

  businessType: z.enum([
    "PROPRIETORSHIP",
    "PARTNERSHIP",
    "PRIVATE_LIMITED",
    "OTHER",
  ]),

  panNumber: z.string().trim().optional(),
  vatNumber: z.string().trim().optional(),

  email: z.string().trim().email().toLowerCase().optional(),
  phone: z.string().trim().min(7).max(20),

  address: z.string().trim().max(255).optional(),

  ownerName: z.string().trim().min(2).max(150),
  ownerEmail: z.string().trim().email().toLowerCase().optional(),
  ownerPhone: z.string().trim().min(7).max(20),
  password: z.string().min(8).max(128),

  branchName: z.string().trim().min(2).max(100),
  branchCode: z.string().trim().min(2).max(20).toUpperCase(),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Email or phone number is required")
    .max(255, "Identifier is too long"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

export type RegisterDealerInput = z.infer<typeof registerDealerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
