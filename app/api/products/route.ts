import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  productCreateSchema,
  productQuerySchema,
} from "@/lib/validations/product";
import {
  badRequest,
  conflict,
  created,
  ok,
  parseJson,
  parseQuery,
  route,
} from "@/lib/api";
import type { Prisma } from "../../../generated/prisma/client";

export const GET = route(async (req) => {
  const {
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    featured,
    sort,
    page,
    limit,
  } = parseQuery(req, productQuerySchema);

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { tags: { has: q.toLowerCase() } },
    ];
  }
  if (category) where.category = { slug: category };
  if (brand) where.brand = { slug: brand };
  if (typeof featured === "boolean") where.featured = featured;
  if (typeof minPrice === "number" || typeof maxPrice === "number") {
    where.price = {
      ...(typeof minPrice === "number" ? { gte: minPrice } : {}),
      ...(typeof maxPrice === "number" ? { lte: maxPrice } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price-asc"
      ? { price: "asc" }
      : sort === "price-desc"
      ? { price: "desc" }
      : sort === "rating"
      ? { rating: "desc" }
      : sort === "popular"
      ? { reviewCount: "desc" }
      : { createdAt: "desc" };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
          take: 4,
        },
      },
    }),
  ]);

  return ok({
    products,
    pagination: {
      page,
      limit,
      total,
      pageCount: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const POST = route(async (req) => {
  await requireAdmin();
  const data = await parseJson(req, productCreateSchema);

  const [dupe, category, brand] = await Promise.all([
    prisma.product.findUnique({ where: { slug: data.slug } }),
    prisma.category.findUnique({ where: { id: data.categoryId } }),
    prisma.brand.findUnique({ where: { id: data.brandId } }),
  ]);

  if (dupe) return conflict("A product with that slug already exists");
  if (!category) return badRequest("Unknown categoryId");
  if (!brand) return badRequest("Unknown brandId");

  const { images, variants, ...rest } = data;

  const product = await prisma.product.create({
    data: {
      ...rest,
      specs: rest.specs as Prisma.InputJsonValue,
      images: images.length
        ? {
            create: images.map((img, i) => ({
              ...img,
              isPrimary: img.isPrimary ?? i === 0,
              order: img.order ?? i,
            })),
          }
        : undefined,
      variants: variants.length ? { create: variants } : undefined,
    },
    include: {
      images: true,
      variants: true,
      category: true,
      brand: true,
    },
  });

  return created({ product });
});
