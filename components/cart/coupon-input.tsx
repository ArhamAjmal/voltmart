"use client";

import { useState, useTransition } from "react";
import { TicketPercent, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  applyCoupon,
  removeCoupon,
  selectCartSubtotal,
  selectCoupon,
} from "@/lib/store/cart-slice";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CouponInput() {
  const dispatch = useAppDispatch();
  const subtotal = useAppSelector(selectCartSubtotal);
  const coupon = useAppSelector(selectCoupon);
  const [code, setCode] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = code.trim();
    if (!value) return;
    startTransition(async () => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ code: value, subtotal }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error ?? "Coupon could not be applied");
          return;
        }
        dispatch(
          applyCoupon({
            code: data.code,
            type: data.type,
            value: data.value,
            discount: data.discount,
          })
        );
        toast.success(`Coupon ${data.code} applied`, {
          description: `You saved $${data.discount.toFixed(2)}.`,
        });
        setCode("");
      } catch {
        toast.error("Network error");
      }
    });
  };

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--c-primary)_30%,transparent)] bg-[color-mix(in_srgb,var(--c-primary-container)_12%,transparent)] px-4 py-3 text-sm">
        <div className="flex items-center gap-2">
          <TicketPercent className="h-4 w-4 text-primary" />
          <span className="font-semibold text-on-surface">{coupon.code}</span>
          <span className="text-on-surface-variant/80">
            − $
            {coupon.discount.toFixed(2)}
          </span>
        </div>
        <button
          type="button"
          aria-label="Remove coupon"
          onClick={() => dispatch(removeCoupon())}
          className="rounded-full p-1 text-on-surface-variant/70 hover:bg-[var(--c-glass)] hover:text-on-surface"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <div className="relative flex-1">
        <TicketPercent className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant/70" />
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Promo code"
          className="pl-11"
        />
      </div>
      <Button type="submit" variant="glass" size="md" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Apply
      </Button>
    </form>
  );
}
