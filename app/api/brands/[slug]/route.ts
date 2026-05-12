import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { brandSchema } from "@/lib/validations/product";
import { conflict, notFound, ok, parseJson, route } from "@/lib/api";

type Ctx = { params: Promise<{ slug: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const brand = await prisma.brand.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) return notFound("Brand not found");
  return ok({ brand });
});

export const PATCH = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const data = await parseJson(req, brandSchema.partial());

  const existing = await prisma.brand.findUnique({ where: { slug } });
  if (!existing) return notFound("Brand not found");

  if (data.slug && data.slug !== slug) {
    const dupe = await prisma.brand.findUnique({ where: { slug: data.slug } });
    if (dupe) return conflict("Slug already in use");
  }

  const brand = await prisma.brand.update({ where: { slug }, data });
  return ok({ brand });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const existing = await prisma.brand.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  if (!existing) return notFound("Brand not found");
  if (existing._count.products > 0) {
    return conflict("Cannot delete a brand that still has products");
  }
  await prisma.brand.delete({ where: { slug } });
  return ok({ deleted: slug });
});
