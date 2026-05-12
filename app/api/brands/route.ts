import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { brandSchema } from "@/lib/validations/product";
import { conflict, created, ok, parseJson, route } from "@/lib/api";

export const GET = route(async () => {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return ok({ brands });
});

export const POST = route(async (req) => {
  await requireAdmin();
  const data = await parseJson(req, brandSchema);

  const dupe = await prisma.brand.findFirst({
    where: { OR: [{ name: data.name }, { slug: data.slug }] },
  });
  if (dupe) return conflict("A brand with that name or slug already exists");

  const brand = await prisma.brand.create({ data });
  return created({ brand });
});
