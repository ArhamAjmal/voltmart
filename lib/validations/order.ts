import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().nullable(),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(40),
  line1: z.string().trim().min(2).max(120),
  line2: z.string().trim().max(120).optional().nullable(),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  postalCode: z.string().trim().min(2).max(20),
  country: z.string().trim().min(2).max(60),
});

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(99),
  variant: z.string().max(120).optional().nullable(),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1).max(40),
  address: addressSchema,
  saveAddress: z.boolean().optional(),
  paymentMethod: z.literal("COD").default("COD"),
  couponCode: z.string().trim().toUpperCase().min(2).max(40).optional(),
  notes: z.string().max(500).optional().nullable(),
});

export const couponValidateSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(40),
  subtotal: z.number().nonnegative(),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
