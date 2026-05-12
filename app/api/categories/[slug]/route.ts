import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { categorySchema } from "@/lib/validations/product";
import { conflict, notFound, ok, parseJson, route } from "@/lib/api";

type Ctx = { params: Promise<{ slug: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  const { slug } = await ctx.params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  if (!category) return notFound("Category not found");
  return ok({ category });
});

export const PATCH = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const data = await parseJson(req, categorySchema.partial());

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (!existing) return notFound("Category not found");

  if (data.slug && data.slug !== slug) {
    const dupe = await prisma.category.findUnique({ where: { slug: data.slug } });
    if (dupe) return conflict("Slug already in use");
  }

  const category = await prisma.category.update({ where: { slug }, data });
  return ok({ category });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const existing = await prisma.category.findUnique({
    where: { slug },
    include: { _count: { select: { products: true } } },
  });
  if (!existing) return notFound("Category not found");
  if (existing._count.products > 0) {
    return conflict("Cannot delete a category that still has products");
  }
  await prisma.category.delete({ where: { slug } });
  return ok({ deleted: slug });
});
