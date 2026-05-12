import { cn } from "@/lib/utils";
import { ProductCard, type ProductCardData } from "./product-card";

export function ProductGrid({
  products,
  className,
  priorityCount = 0,
}: {
  products: ProductCardData[];
  className?: string;
  priorityCount?: number;
}) {
  if (!products.length) {
    return (
      <div className="glass rounded-[24px] p-12 text-center">
        <p className="font-display text-xl font-semibold">No products found</p>
        <p className="mt-2 text-sm text-on-surface-variant/80">
          Try adjusting filters or browse a different category.
        </p>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "grid gap-4 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
