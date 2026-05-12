import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ProductsTable, type AdminProductRow } from "./products-table";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      brand: { select: { name: true } },
      images: { take: 1, orderBy: [{ isPrimary: "desc" }, { order: "asc" }] },
    },
    take: 500,
  });

  const rows: AdminProductRow[] = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    stock: p.stock,
    isActive: p.isActive,
    featured: p.featured,
    category: p.category.name,
    brand: p.brand.name,
    image: p.images[0]?.url ?? null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" />
            New product
          </Link>
        </Button>
      </div>
      <ProductsTable rows={rows} />
    </div>
  );
}
