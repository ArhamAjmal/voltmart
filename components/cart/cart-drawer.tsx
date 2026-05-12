"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag, Sparkles, Truck } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  selectCartItems,
  selectCartSubtotal,
  selectCoupon,
} from "@/lib/store/cart-slice";
import {
  selectCartOpen,
  setCartOpen,
} from "@/lib/store/ui-slice";

import { CartItemRow } from "./cart-item-row";
import { CouponInput } from "./coupon-input";
import { formatCurrency } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 99;

export function CartDrawer() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const open = useAppSelector(selectCartOpen);
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const coupon = useAppSelector(selectCoupon);

  const discount = coupon?.discount ?? 0;
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 9;
  const total = Math.max(0, subtotal - discount + shipping);

  const close = () => dispatch(setCartOpen(false));

  const checkout = () => {
    close();
    router.push("/checkout");
  };

  const progress =
    subtotal === 0
      ? 0
      : Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const toFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <Sheet open={open} onOpenChange={(o) => dispatch(setCartOpen(o))}>
      <SheetContent
        side="right"
        className="flex w-full max-w-[460px] flex-col gap-6 p-0"
      >
        <SheetHeader className="border-b border-[var(--c-glass-border)] px-6 pb-5 pt-8">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            Your cart
            <span className="ml-auto text-sm text-on-surface-variant">
              {items.length} item{items.length === 1 ? "" : "s"}
            </span>
          </SheetTitle>

          {/* Free-shipping meter */}
          {items.length > 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c-glass)]">
                <div
                  className="h-full bg-[image:var(--grad-brand)] transition-all duration-500 ease-[var(--ease-out-expo)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="flex items-center gap-1.5 text-[11px] text-on-surface-variant">
                <Truck className="h-3 w-3" />
                {toFreeShip === 0 ? (
                  <span className="text-tertiary">
                    Free express shipping unlocked.
                  </span>
                ) : (
                  <>
                    Add {formatCurrency(toFreeShip)} more for free express
                    shipping.
                  </>
                )}
              </p>
            </div>
          )}
        </SheetHeader>

        {items.length === 0 ? (
          <EmptyCart onClose={close} />
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5 pb-2 flex flex-col gap-3">
              {items.map((i) => (
                <CartItemRow
                  key={`${i.productId}-${i.variantKey ?? ""}`}
                  item={i}
                  onNavigate={close}
                />
              ))}
            </ul>

            <div className="flex flex-col gap-4 border-t border-[var(--c-glass-border)] px-6 py-5">
              <CouponInput />

              <dl className="flex flex-col gap-1.5 text-sm">
                <Row label="Subtotal" value={formatCurrency(subtotal)} />
                {discount > 0 && (
                  <Row
                    label={`Discount (${coupon!.code})`}
                    value={`− ${formatCurrency(discount)}`}
                    accent
                  />
                )}
                <Row
                  label="Shipping"
                  value={shipping === 0 ? "Free" : formatCurrency(shipping)}
                />
                <div className="my-2 h-px bg-[var(--c-glass-border)]" />
                <Row
                  label="Total"
                  value={formatCurrency(total)}
                  emphasis
                />
              </dl>

              <Button size="lg" className="w-full" onClick={checkout}>
                Secure checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
              <button
                type="button"
                onClick={close}
                className="text-center text-xs text-on-surface-variant/70 hover:text-on-surface underline-offset-4 hover:underline"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({
  label,
  value,
  emphasis,
  accent,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt
        className={
          emphasis
            ? "font-display text-base font-semibold"
            : "text-sm text-on-surface-variant"
        }
      >
        {label}
      </dt>
      <dd
        className={
          emphasis
            ? "font-display text-lg font-semibold"
            : accent
            ? "text-sm text-primary"
            : "text-sm text-on-surface"
        }
      >
        {value}
      </dd>
    </div>
  );
}

function EmptyCart({ onClose }: { onClose: () => void }) {
  return (
    <div className="mx-6 flex flex-1 flex-col items-center justify-center gap-5 rounded-[24px] border border-dashed border-[var(--c-glass-border-strong)] bg-[var(--c-glass)] p-10 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-[0_0_28px_-6px_color-mix(in_srgb,var(--c-primary-container)_55%,transparent)]">
        <Sparkles className="h-7 w-7" />
      </span>
      <div>
        <p className="font-display text-lg font-semibold">Your cart is empty</p>
        <p className="mt-1 text-sm text-on-surface-variant/80">
          Browse the showroom — flash sale ends soon.
        </p>
      </div>
      <Button asChild size="md" onClick={onClose}>
        <Link href="/shop">
          Explore products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
