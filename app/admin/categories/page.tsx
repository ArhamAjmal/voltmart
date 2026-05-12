import { prisma } from "@/lib/prisma";
import { TaxonomyCrud } from "../taxonomy-crud";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <TaxonomyCrud
      kind="category"
      heading="Categories"
      sub="Group products by what they are — phones, laptops, audio, etc."
      initial={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        productCount: c._count.products,
      }))}
    />
  );
}
