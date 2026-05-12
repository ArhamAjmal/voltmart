import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { categorySchema } from "@/lib/validations/product";
import { conflict, created, ok, parseJson, route } from "@/lib/api";

export const GET = route(async () => {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return ok({ categories });
});

export const POST = route(async (req) => {
  await requireAdmin();
  const data = await parseJson(req, categorySchema);

  const dupe = await prisma.category.findFirst({
    where: { OR: [{ name: data.name }, { slug: data.slug }] },
  });
  if (dupe) return conflict("A category with that name or slug already exists");

  const category = await prisma.category.create({ data });
  return created({ category });
});
