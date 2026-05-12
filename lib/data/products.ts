import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "../../generated/prisma/client";

export type ProductListItem = Awaited<ReturnType<typeof listProducts>>["products"][number];
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

interface ListOptions {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "rating" | "popular";
  page?: number;
  limit?: number;
}

export async function listProducts(opts: ListOptions = {}) {
  const {
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    featured,
    sort = "newest",
    page = 1,
    limit = 12,
  } = opts;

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
          take: 2,
        },
      },
    }),
  ]);

  return {
    products,
    total,
    page,
    limit,
    pageCount: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getFeaturedProducts(limit = 6) {
  const { products } = await listProducts({ featured: true, limit });
  return products;
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      brand: true,
      images: { orderBy: [{ isPrimary: "desc" }, { order: "asc" }] },
      variants: { orderBy: { type: "asc" } },
      reviews: {
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              image: true,
            },
          },
        },
      },
    },
  });
}

export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      categoryId,
      NOT: { id: productId },
    },
    take: limit,
    orderBy: { rating: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      images: {
        orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
        take: 1,
      },
    },
  });
}
