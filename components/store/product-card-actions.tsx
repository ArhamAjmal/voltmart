"use client";

import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { addItem } from "@/lib/store/cart-slice";
import {
  selectIsWishlisted,
  toggleWishlist,
} from "@/lib/store/wishlist-slice";
import { setCartOpen } from "@/lib/store/ui-slice";
import { cn } from "@/lib/utils";

export interface CardActionsProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  rating: number;
  reviewCount: number;
  brand?: { name: string } | null;
  imageUrl?: string | null;
  maxStock?: number;
}

export function ProductCardActions({
  product,
}: {
  product: CardActionsProduct;
}) {
  const dispatch = useAppDispatch();
  const wishlisted = useAppSelector(selectIsWishlisted(product.id));

  const onSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      toggleWishlist({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name,
        price: product.price,
        comparePrice: product.comparePrice,
        imageUrl: product.imageUrl,
        rating: product.rating,
        reviewCount: product.reviewCount,
      })
    );
    toast.success(wishlisted ? "Removed from wishlist" : "Saved to wishlist");
  };

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name,
        price: product.price,
        comparePrice: product.comparePrice,
        imageUrl: product.imageUrl,
        maxStock: product.maxStock,
        quantity: 1,
      })
    );
    dispatch(setCartOpen(true));
  };

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 transition-all duration-500 ease-[var(--ease-out-expo)] translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto">
      <button
        type="button"
        aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
        onClick={onSave}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border bg-[var(--c-glass)] px-3 py-2 text-xs backdrop-blur-xl transition-colors",
          wishlisted
            ? "border-primary text-primary"
            : "border-[var(--c-glass-border-strong)] text-on-surface hover:text-primary hover:border-[color-mix(in_srgb,var(--c-primary)_40%,transparent)]"
        )}
      >
        <Heart
          className={cn("h-3.5 w-3.5", wishlisted && "fill-primary")}
        />
        {wishlisted ? "Saved" : "Save"}
      </button>
      <button
        type="button"
        aria-label="Add to cart"
        onClick={onAdd}
        className="inline-flex items-center gap-1.5 rounded-full bg-[image:var(--grad-brand)] px-3 py-2 text-xs font-medium text-white shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)] transition-transform hover:scale-105"
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        Add
      </button>
    </div>
  );
}
