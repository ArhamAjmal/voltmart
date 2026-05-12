import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and dashes");

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug,
  icon: z.string().trim().max(120).optional().nullable(),
});

export const brandSchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug,
  logo: z.string().url().max(500).optional().nullable(),
});

export const productImageSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
  alt: z.string().max(200).optional().nullable(),
  isPrimary: z.boolean().optional(),
  order: z.number().int().nonnegative().optional(),
});

export const productVariantSchema = z.object({
  type: z.string().min(1).max(40),
  value: z.string().min(1).max(60),
  hex: z
    .string()
    .regex(/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, "Use a #RRGGBB color")
    .optional()
    .nullable(),
  stock: z.number().int().nonnegative().default(0),
  price: z.number().positive().optional().nullable(),
});

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug,
  description: z.string().trim().min(10).max(8000),
  price: z.number().positive(),
  comparePrice: z.number().positive().optional().nullable(),
  stock: z.number().int().nonnegative().default(0),
  badge: z.string().trim().max(40).optional().nullable(),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  specs: z.record(z.string(), z.unknown()).default({}),
  categoryId: z.string().min(1),
  brandId: z.string().min(1),
  images: z.array(productImageSchema).max(12).default([]),
  variants: z.array(productVariantSchema).max(40).default([]),
});

export const productUpdateSchema = productCreateSchema.partial();

export const productQuerySchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  featured: z
    .union([z.literal("true"), z.literal("false")])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
  sort: z
    .enum(["newest", "price-asc", "price-desc", "rating", "popular"])
    .default("newest"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(60).default(12),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
