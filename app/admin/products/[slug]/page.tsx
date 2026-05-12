import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: [{ isPrimary: "desc" }, { order: "asc" }],
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  if (!product) notFound();

  return (
    <ProductForm
      mode="edit"
      categories={categories}
      brands={brands}
      initial={{
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: product.price,
        comparePrice: product.comparePrice,
        stock: product.stock,
        badge: product.badge,
        featured: product.featured,
        isActive: product.isActive,
        tags: product.tags,
        specs: product.specs as Record<string, unknown>,
        categoryId: product.categoryId,
        brandId: product.brandId,
        images: product.images.map((i) => ({
          id: i.id,
          url: i.url,
          publicId: i.publicId,
          alt: i.alt,
        })),
      }}
    />
  );
}
