import { prisma } from "@/lib/prisma";
import { TaxonomyCrud } from "../taxonomy-crud";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <TaxonomyCrud
      kind="brand"
      heading="Brands"
      sub="Manage the manufacturers behind your catalog."
      initial={brands.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        icon: b.logo,
        productCount: b._count.products,
      }))}
    />
  );
}
