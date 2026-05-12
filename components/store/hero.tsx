import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, cn } from "@/lib/utils";

const STATS = [
  { value: "120K+", label: "Premium gadgets shipped" },
  { value: "4.9 / 5", label: "Average review rating" },
  { value: "48h", label: "Express dispatch" },
];

export interface HeroProduct {
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  stock: number;
  badge?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
}

export function Hero({ product }: { product?: HeroProduct | null }) {
  const hasImage = Boolean(product?.imageUrl);
  const inStock = (product?.stock ?? 0) > 0;

  return (
    <section className="relative pt-12 lg:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        {/* Copy */}
        <div className="flex flex-col gap-7">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {product
              ? `${product.badge ?? "Featured"} · ${product.name}`
              : "New flagships every season"}
          </span>

          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            The future,
            <br />
            <span className="text-gradient-brand">in stock.</span>
          </h1>

          <p className="max-w-md text-base leading-relaxed text-on-surface-variant/85 sm:text-lg">
            VoltStore is where premium hardware meets cinematic shopping. Phones,
            laptops, audio, gaming and smart devices — curated and presented like
            the launch they deserve.
          </p>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link href="/shop">
                Shop now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="glass" size="lg">
              <Link href="/shop?featured=true">
                See flagships
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <dl className="grid grid-cols-3 gap-6 border-t border-[var(--c-glass-border)] pt-6">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dt className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
                  {s.label}
                </dt>
                <dd className="font-display text-2xl font-bold tracking-tight">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Visual — featured product, falls back to abstract gradient if no product yet */}
        <Link
          href={product ? `/products/${product.slug}` : "/shop"}
          className="group relative mx-auto flex aspect-square w-full max-w-lg items-center justify-center"
        >
          <div className="absolute inset-0 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_30%,color-mix(in_srgb,var(--c-primary-container)_55%,transparent),transparent_70%)] blur-3xl" />
          <div className="relative aspect-square w-full overflow-hidden rounded-[36px] glass-strong p-8 animate-float">
            {/* Product image OR abstract gradient block */}
            <div
              className={cn(
                "absolute left-8 top-8 right-8 bottom-24 overflow-hidden rounded-[24px] transition-transform duration-700 group-hover:scale-[1.02]",
                !hasImage &&
                  "bg-[image:var(--grad-brand)] opacity-90 shadow-[0_30px_80px_-40px_color-mix(in_srgb,var(--c-primary)_55%,transparent)]"
              )}
            >
              {hasImage ? (
                <Image
                  src={product!.imageUrl!}
                  alt={product!.imageAlt ?? product!.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="object-cover"
                />
              ) : (
                <>
                  <div className="absolute inset-3 rounded-[18px] bg-[radial-gradient(120%_80%_at_50%_0%,rgba(255,255,255,0.35),transparent_55%)]" />
                  <div className="absolute inset-x-3 bottom-3 h-10 rounded-2xl bg-black/30 backdrop-blur-sm" />
                </>
              )}
            </div>

            {/* Bottom info plate */}
            <div className="absolute inset-x-8 bottom-8 flex h-16 items-center justify-between rounded-2xl border border-[var(--c-glass-border-strong)] bg-[var(--c-glass)] px-4 backdrop-blur-xl">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/70">
                  {product ? (inStock ? "Now shipping" : "Coming soon") : "Now shipping"}
                </p>
                <p className="truncate font-display text-sm font-semibold">
                  {product ? product.name : "Premium gadgets"}
                </p>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                {product && (
                  <p className="font-display text-sm font-semibold tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                )}
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                    inStock
                      ? "bg-[color-mix(in_srgb,var(--c-tertiary)_18%,transparent)] text-tertiary"
                      : "bg-[color-mix(in_srgb,var(--c-error)_22%,transparent)] text-error"
                  )}
                >
                  {inStock ? "In stock" : "Sold out"}
                </span>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
