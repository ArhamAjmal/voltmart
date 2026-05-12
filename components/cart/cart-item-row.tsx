"use client";

import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { ProductThumb } from "@/components/store/product-thumb";
import { Price } from "@/components/store/price";
import { useAppDispatch } from "@/lib/store/hooks";
import {
  decrementItem,
  incrementItem,
  removeItem,
  type CartItem,
} from "@/lib/store/cart-slice";
import { cn } from "@/lib/utils";

export function CartItemRow({
  item,
  onNavigate,
}: {
  item: CartItem;
  onNavigate?: () => void;
}) {
  const dispatch = useAppDispatch();
  const target = { productId: item.productId, variantKey: item.variantKey };

  return (
    <li className="grid grid-cols-[88px_1fr_auto] gap-3 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-3 backdrop-blur-xl">
      <Link
        href={`/products/${item.slug}`}
        onClick={onNavigate}
        className="block"
        aria-label={item.name}
      >
        <ProductThumb
          src={item.imageUrl}
          seed={item.slug}
          alt={item.name}
          className="aspect-square rounded-xl"
          sizes="88px"
        />
      </Link>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Link
          href={`/products/${item.slug}`}
          onClick={onNavigate}
          className="line-clamp-2 font-display text-sm font-semibold leading-tight text-on-surface hover:text-primary"
        >
          {item.name}
        </Link>
        {item.variant && (
          <p className="text-xs text-on-surface-variant/75">{item.variant}</p>
        )}
        {item.brand && (
          <p className="text-[11px] uppercase tracking-[0.15em] text-on-surface-variant/60">
            {item.brand}
          </p>
        )}

        <div className="mt-1 flex items-center gap-1.5">
          <QtyButton
            ariaLabel="Decrease quantity"
            onClick={() => dispatch(decrementItem(target))}
          >
            <Minus className="h-3 w-3" />
          </QtyButton>
          <span className="min-w-7 text-center text-sm tabular-nums">
            {item.quantity}
          </span>
          <QtyButton
            ariaLabel="Increase quantity"
            disabled={
              typeof item.maxStock === "number" && item.quantity >= item.maxStock
            }
            onClick={() => dispatch(incrementItem(target))}
          >
            <Plus className="h-3 w-3" />
          </QtyButton>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between gap-2">
        <button
          type="button"
          aria-label="Remove from cart"
          onClick={() => dispatch(removeItem(target))}
          className="rounded-full p-1.5 text-on-surface-variant/70 transition-colors hover:bg-[var(--c-glass)] hover:text-error"
        >
          <X className="h-4 w-4" />
        </button>
        <Price
          amount={item.price * item.quantity}
          compareAt={
            item.comparePrice
              ? item.comparePrice * item.quantity
              : undefined
          }
          size="sm"
        />
      </div>
    </li>
  );
}

function QtyButton({
  children,
  onClick,
  ariaLabel,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  ariaLabel: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--c-glass-border)] text-on-surface-variant transition-all",
        "hover:border-primary/40 hover:text-on-surface hover:bg-[var(--c-glass-strong)]",
        "disabled:cursor-not-allowed disabled:opacity-40"
      )}
    >
      {children}
    </button>
  );
}
