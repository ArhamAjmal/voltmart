import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { ProductGrid } from "@/components/store/product-grid";
import {
  CatalogFilters,
  ActiveFilterChips,
} from "@/components/store/catalog-filters";
import { SortSelect } from "@/components/store/sort-select";
import { Pagination } from "@/components/store/pagination";
import { ProductGridSkeleton } from "@/components/store/product-card-skeleton";
import { listProducts } from "@/lib/data/products";
import { getAllBrands, getAllCategories } from "@/lib/data/taxonomy";
import { productQuerySchema } from "@/lib/validations/product";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse premium gadgets curated by VoltStore.",
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function flatten(sp: Record<string, string | string[] | undefined>) {
  const out: Record<string, string> = {};
  Object.entries(sp).forEach(([k, v]) => {
    if (typeof v === "string") out[k] = v;
    else if (Array.isArray(v) && v.length) out[k] = v[0];
  });
  return out;
}

export default async function ShopPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const flat = flatten(sp);
  const parsed = productQuerySchema.safeParse(flat);
  const params = parsed.success
    ? parsed.data
    : productQuerySchema.parse({});

  const [{ products, total, page, pageCount }, categories, brands] = await Promise.all([
    listProducts(params),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <Container className="py-12 lg:py-16">
      <div className="mb-10 flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant/60">
          The showroom
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {params.q
            ? `Results for “${params.q}”`
            : params.category
            ? `${categories.find((c) => c.slug === params.category)?.name ?? "Shop"}`
            : "All products"}
        </h1>
        <p className="text-sm text-on-surface-variant/80">
          {total} product{total === 1 ? "" : "s"} · curated for the next decade
          of consumer tech.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <CatalogFilters
          categories={categories.map((c) => ({
            slug: c.slug,
            name: c.name,
            count: c._count.products,
          }))}
          brands={brands.map((b) => ({
            slug: b.slug,
            name: b.name,
            count: b._count.products,
          }))}
          active={{
            category: params.category,
            brand: params.brand,
            minPrice: params.minPrice,
            maxPrice: params.maxPrice,
          }}
        />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <ActiveFilterChips
              active={{
                category: params.category,
                brand: params.brand,
                minPrice: params.minPrice,
                maxPrice: params.maxPrice,
              }}
            />
            <SortSelect current={params.sort} />
          </div>

          <Suspense fallback={<ProductGridSkeleton count={params.limit} />}>
            <ProductGrid products={products} priorityCount={4} />
          </Suspense>

          <Pagination page={page} pageCount={pageCount} searchParams={sp} />
        </div>
      </div>
    </Container>
  );
}
