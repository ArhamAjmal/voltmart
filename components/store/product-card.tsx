import Link from "next/link";
import { ProductThumb } from "./product-thumb";
import { ProductCardActions } from "./product-card-actions";
import { Price } from "./price";
import { StarRating } from "./star-rating";
import { cn } from "@/lib/utils";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  rating: number;
  reviewCount: number;
  badge?: string | null;
  stock?: number;
  brand?: { name: string; slug: string } | null;
  category?: { name: string; slug: string } | null;
  images?: { url: string; alt?: string | null }[];
}

export function ProductCard({
  product,
  className,
  priority,
}: {
  product: ProductCardData;
  className?: string;
  priority?: boolean;
}) {
  const primary = product.images?.[0];
  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group relative flex flex-col gap-4 rounded-[24px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-3 backdrop-blur-xl transition-all duration-500 ease-[var(--ease-out-expo)]",
        "hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--c-primary)_40%,transparent)] hover:shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--c-primary-container)_55%,transparent)]",
        className
      )}
    >
      <div className="relative">
        <ProductThumb
          seed={product.slug}
          src={primary?.url}
          alt={primary?.alt ?? product.name}
          badge={product.badge}
          priority={priority}
        />

        <ProductCardActions
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            comparePrice: product.comparePrice,
            rating: product.rating,
            reviewCount: product.reviewCount,
            brand: product.brand,
            imageUrl: primary?.url,
            maxStock: product.stock,
          }}
        />
      </div>

      <div className="flex flex-col gap-2 px-2 pb-2">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em] text-on-surface-variant/70">
          <span className="min-w-0 truncate">
            {product.brand?.name ?? "VoltStore"}
          </span>
          <StarRating
            rating={product.rating}
            reviewCount={product.reviewCount}
            size="xs"
            className="shrink-0"
          />
        </div>
        <h3 className="font-display text-base font-semibold leading-tight text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <Price amount={product.price} compareAt={product.comparePrice} size="sm" />
      </div>
    </Link>
  );
}
