"use client";

import { useMemo, useState } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { VariantPicker } from "./variant-picker";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { addItem } from "@/lib/store/cart-slice";
import {
  selectIsWishlisted,
  toggleWishlist,
} from "@/lib/store/wishlist-slice";
import { setCartOpen } from "@/lib/store/ui-slice";
import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  type: string;
  value: string;
  hex?: string | null;
  stock: number;
  price?: number | null;
}

interface PurchaseProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  brand?: { name: string } | null;
  stock: number;
  imageUrl?: string | null;
}

export function ProductPurchase({
  product,
  variants,
}: {
  product: PurchaseProduct;
  variants: Variant[];
}) {
  const dispatch = useAppDispatch();
  const wishlisted = useAppSelector(selectIsWishlisted(product.id));

  // Group variants by type, default-select first in-stock
  const groups = useMemo(() => {
    const m = new Map<string, Variant[]>();
    variants.forEach((v) => {
      if (!m.has(v.type)) m.set(v.type, []);
      m.get(v.type)!.push(v);
    });
    return m;
  }, [variants]);

  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    groups.forEach((vals, type) => {
      const first = vals.find((v) => v.stock > 0) ?? vals[0];
      if (first) init[type] = first.id;
    });
    return init;
  });

  const [qty, setQty] = useState(1);

  const inStock = product.stock > 0;
  const selectedLabel = useMemo(() => {
    const labels = Array.from(groups.entries())
      .map(([, vals]) => vals.find((v) => v.id === selection[vals[0].type])?.value)
      .filter(Boolean)
      .join(" / ");
    return labels || undefined;
  }, [groups, selection]);

  const variantKey = useMemo(() => {
    return Object.values(selection).join("|");
  }, [selection]);

  const addToCart = () => {
    dispatch(
      addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name,
        price: product.price,
        comparePrice: product.comparePrice,
        imageUrl: product.imageUrl,
        variant: selectedLabel,
        variantKey: variantKey || undefined,
        maxStock: product.stock,
        quantity: qty,
      })
    );
    dispatch(setCartOpen(true));
  };

  const onSave = () => {
    dispatch(
      toggleWishlist({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name,
        price: product.price,
        comparePrice: product.comparePrice,
        imageUrl: product.imageUrl,
      })
    );
    toast.success(wishlisted ? "Removed from wishlist" : "Saved to wishlist");
  };

  return (
    <div className="flex flex-col gap-7">
      <VariantPickerControlled
        groups={groups}
        selection={selection}
        onChange={setSelection}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-1 backdrop-blur-xl">
          <QtyBtn ariaLabel="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            <Minus className="h-4 w-4" />
          </QtyBtn>
          <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
            {qty}
          </span>
          <QtyBtn
            ariaLabel="Increase"
            disabled={qty >= product.stock}
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          >
            <Plus className="h-4 w-4" />
          </QtyBtn>
        </div>

        <Button
          size="lg"
          className="sm:flex-1"
          disabled={!inStock}
          onClick={addToCart}
        >
          <ShoppingBag className="h-4 w-4" />
          {inStock ? "Add to cart" : "Sold out"}
        </Button>
        <Button
          size="lg"
          variant="glass"
          className="sm:w-auto"
          onClick={onSave}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-primary text-primary")} />
          {wishlisted ? "Saved" : "Save"}
        </Button>
      </div>
    </div>
  );
}

function QtyBtn({
  children,
  onClick,
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-[var(--c-glass-strong)] hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

// Controlled wrapper around the existing presentational picker
function VariantPickerControlled({
  groups,
  selection,
  onChange,
}: {
  groups: Map<string, Variant[]>;
  selection: Record<string, string>;
  onChange: (s: Record<string, string>) => void;
}) {
  if (groups.size === 0) return null;
  return (
    <div className="flex flex-col gap-5">
      {Array.from(groups.entries()).map(([type, items]) => (
        <div key={type} className="flex flex-col gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/70">
            {type}
            <span className="ml-2 text-on-surface">
              {items.find((v) => v.id === selection[type])?.value}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {items.map((v) => {
              const isActive = selection[type] === v.id;
              const isOOS = v.stock <= 0;
              const isColor = type.toLowerCase() === "color" && v.hex;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={isOOS}
                  onClick={() => onChange({ ...selection, [type]: v.id })}
                  className={cn(
                    "group relative inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all",
                    isActive
                      ? "border-primary text-on-surface shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-primary)_18%,transparent)]"
                      : "border-[var(--c-glass-border)] text-on-surface-variant hover:border-[var(--c-glass-border-strong)] hover:text-on-surface",
                    isOOS && "opacity-40 line-through cursor-not-allowed"
                  )}
                  aria-pressed={isActive}
                >
                  {isColor && (
                    <span
                      className="h-4 w-4 rounded-full border border-white/20"
                      style={{ background: v.hex! }}
                    />
                  )}
                  {v.value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
