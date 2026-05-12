"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Item = { slug: string; name: string; count: number };

interface CatalogFiltersProps {
  categories: Item[];
  brands: Item[];
  active: {
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
  };
}

export function CatalogFilters({ categories, brands, active }: CatalogFiltersProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();

  const update = (key: string, value?: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  };

  const clearAll = () => router.push(pathname);

  const hasFilters =
    active.category || active.brand || active.minPrice || active.maxPrice;

  const Inner = (
    <div className="flex flex-col gap-8">
      <FilterGroup title="Categories">
        <ul className="flex flex-col gap-1">
          <FilterRow
            label="All categories"
            active={!active.category}
            onClick={() => update("category", null)}
          />
          {categories.map((c) => (
            <FilterRow
              key={c.slug}
              label={c.name}
              count={c.count}
              active={active.category === c.slug}
              onClick={() => update("category", c.slug)}
            />
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Brands">
        <ul className="flex flex-col gap-1">
          <FilterRow
            label="All brands"
            active={!active.brand}
            onClick={() => update("brand", null)}
          />
          {brands.map((b) => (
            <FilterRow
              key={b.slug}
              label={b.name}
              count={b.count}
              active={active.brand === b.slug}
              onClick={() => update("brand", b.slug)}
            />
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Price">
        <PriceRangeButtons active={active} update={update} />
      </FilterGroup>

      {hasFilters && (
        <Button variant="glass" size="sm" onClick={clearAll}>
          <X className="h-3.5 w-3.5" />
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:sticky lg:top-24 lg:h-fit">
        {Inner}
      </aside>
      {/* Mobile drawer */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="glass" size="sm" className="w-full sm:w-auto">
              <SlidersHorizontal className="h-4 w-4" />
              Filters{hasFilters ? " · active" : ""}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="pt-8">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6">{Inner}</div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/60">
        {title}
      </h3>
      {children}
    </div>
  );
}

function FilterRow({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count?: number;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={
          "group flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors " +
          (active
            ? "bg-[color-mix(in_srgb,var(--c-primary-container)_15%,transparent)] text-primary"
            : "text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-on-surface")
        }
      >
        <span>{label}</span>
        {typeof count === "number" && (
          <span className="text-xs text-on-surface-variant/60">{count}</span>
        )}
      </button>
    </li>
  );
}

const PRICE_BANDS = [
  { label: "Under $200", min: 0, max: 200 },
  { label: "$200 – $500", min: 200, max: 500 },
  { label: "$500 – $1,000", min: 500, max: 1000 },
  { label: "$1,000 – $2,000", min: 1000, max: 2000 },
  { label: "$2,000+", min: 2000, max: undefined },
];

function PriceRangeButtons({
  active,
  update,
}: {
  active: CatalogFiltersProps["active"];
  update: (key: string, value?: string | null) => void;
}) {
  const setBand = (min?: number, max?: number) => {
    update("minPrice", min ? String(min) : null);
    update("maxPrice", max ? String(max) : null);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {PRICE_BANDS.map((b) => {
        const isActive =
          (active.minPrice ?? 0) === (b.min ?? 0) &&
          (active.maxPrice ?? 0) === (b.max ?? 0);
        return (
          <button
            key={b.label}
            type="button"
            onClick={() => setBand(b.min, b.max)}
            className={
              "rounded-full px-3 py-1.5 text-xs transition-colors border " +
              (isActive
                ? "border-[color-mix(in_srgb,var(--c-primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--c-primary-container)_20%,transparent)] text-primary"
                : "border-[var(--c-glass-border)] text-on-surface-variant hover:text-on-surface hover:border-[var(--c-glass-border-strong)]")
            }
          >
            {b.label}
          </button>
        );
      })}
    </div>
  );
}

export function ActiveFilterChips({ active }: { active: CatalogFiltersProps["active"] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const drop = (key: string) => {
    const next = new URLSearchParams(params.toString());
    next.delete(key);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  };

  const items: { key: string; label: string }[] = [];
  if (active.category) items.push({ key: "category", label: `Category: ${active.category}` });
  if (active.brand) items.push({ key: "brand", label: `Brand: ${active.brand}` });
  if (active.minPrice) items.push({ key: "minPrice", label: `≥ $${active.minPrice}` });
  if (active.maxPrice) items.push({ key: "maxPrice", label: `≤ $${active.maxPrice}` });
  if (params.get("q")) items.push({ key: "q", label: `“${params.get("q")}”` });

  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((i) => (
        <button
          key={i.key + i.label}
          onClick={() => drop(i.key)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant transition-colors hover:text-on-surface"
        >
          {i.label}
          <X className="h-3 w-3" />
        </button>
      ))}
      <Link
        href={pathname}
        className="text-xs text-on-surface-variant/70 hover:text-on-surface underline-offset-4 hover:underline"
      >
        Clear
      </Link>
    </div>
  );
}
