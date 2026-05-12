import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { productUpdateSchema } from "@/lib/validations/product";
import {
  badRequest,
  conflict,
  notFound,
  ok,
  parseJson,
  route,
} from "@/lib/api";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import type { Prisma } from "../../../../generated/prisma/client";

type Ctx = { params: Promise<{ slug: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      brand: true,
      images: { orderBy: [{ isPrimary: "desc" }, { order: "asc" }] },
      variants: true,
      reviews: {
        take: 12,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, image: true } },
        },
      },
    },
  });
  if (!product) return notFound("Product not found");
  return ok({ product });
});

export const PATCH = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const data = await parseJson(req, productUpdateSchema);

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (!existing) return notFound("Product not found");

  if (data.slug && data.slug !== slug) {
    const dupe = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (dupe) return conflict("Slug already in use");
  }

  if (data.categoryId) {
    const c = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!c) return badRequest("Unknown categoryId");
  }
  if (data.brandId) {
    const b = await prisma.brand.findUnique({ where: { id: data.brandId } });
    if (!b) return badRequest("Unknown brandId");
  }

  const { images, variants, specs, ...rest } = data;
  // Only allow scalar updates here; image and variant mutations go through
  // dedicated endpoints (added later) to keep this route bounded.
  const updateData: Prisma.ProductUncheckedUpdateInput = {
    ...rest,
    ...(specs ? { specs: specs as Prisma.InputJsonValue } : {}),
  };

  const product = await prisma.product.update({
    where: { slug },
    data: updateData,
    include: { images: true, variants: true, category: true, brand: true },
  });

  void images;
  void variants;

  return ok({ product });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const existing = await prisma.product.findUnique({
    where: { slug },
    include: { images: { select: { publicId: true } } },
  });
  if (!existing) return notFound("Product not found");

  // Best-effort delete from Cloudinary; don't block the DB delete on failure.
  await Promise.allSettled(
    existing.images.map((img) => deleteCloudinaryAsset(img.publicId))
  );

  await prisma.product.delete({ where: { slug } });
  return ok({ deleted: slug });
});
