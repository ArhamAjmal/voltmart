"use client";

import Link from "next/link";
import { Heart, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/store/price";
import { ProductThumb } from "@/components/store/product-thumb";
import { StarRating } from "@/components/store/star-rating";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  clearWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "@/lib/store/wishlist-slice";
import { addItem } from "@/lib/store/cart-slice";
import { setCartOpen } from "@/lib/store/ui-slice";

export default function WishlistPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWishlistItems);

  const moveToCart = (item: (typeof items)[number]) => {
    dispatch(
      addItem({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        brand: item.brand,
        price: item.price,
        comparePrice: item.comparePrice,
        imageUrl: item.imageUrl,
        quantity: 1,
      })
    );
    dispatch(removeFromWishlist(item.productId));
    dispatch(setCartOpen(true));
  };

  return (
    <Container className="py-12 lg:py-16">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant/60">
            Your collection
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Wishlist
          </h1>
          <p className="text-sm text-on-surface-variant/80">
            {items.length} product{items.length === 1 ? "" : "s"} saved for later.
          </p>
        </div>
        {items.length > 0 && (
          <Button
            variant="glass"
            size="sm"
            onClick={() => {
              dispatch(clearWishlist());
              toast.success("Wishlist cleared");
            }}
          >
            <Trash2 className="h-4 w-4" />
            Clear all
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-5 rounded-[28px] border border-dashed border-[var(--c-glass-border-strong)] bg-[var(--c-glass)] p-12 text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-[0_0_24px_-6px_color-mix(in_srgb,var(--c-primary-container)_55%,transparent)]">
            <Heart className="h-7 w-7" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold">
              No favourites yet
            </p>
            <p className="mt-1 text-sm text-on-surface-variant/80">
              Tap the heart on any product to start your collection.
            </p>
          </div>
          <Button asChild>
            <Link href="/shop">
              Explore products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.productId}
              className="group relative flex flex-col gap-4 rounded-[24px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-3 backdrop-blur-xl"
            >
              <Link href={`/products/${item.slug}`}>
                <ProductThumb
                  src={item.imageUrl}
                  seed={item.slug}
                  alt={item.name}
                />
              </Link>
              <div className="flex flex-col gap-2 px-2">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-on-surface-variant/70">
                  <span>{item.brand ?? "VoltStore"}</span>
                  {typeof item.rating === "number" && (
                    <StarRating rating={item.rating} reviewCount={item.reviewCount} size="xs" />
                  )}
                </div>
                <Link
                  href={`/products/${item.slug}`}
                  className="font-display text-base font-semibold leading-tight line-clamp-2 hover:text-primary"
                >
                  {item.name}
                </Link>
                <Price amount={item.price} compareAt={item.comparePrice} size="sm" />
              </div>
              <div className="flex gap-2 px-1 pb-1">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => moveToCart(item)}
                >
                  <ShoppingBag className="h-4 w-4" />
                  Move to cart
                </Button>
                <Button
                  size="sm"
                  variant="glass"
                  aria-label="Remove"
                  onClick={() => dispatch(removeFromWishlist(item.productId))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
