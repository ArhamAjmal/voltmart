"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  Loader2,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { ProductThumb } from "@/components/store/product-thumb";
import { Price } from "@/components/store/price";
import { CouponInput } from "@/components/cart/coupon-input";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
  selectCoupon,
} from "@/lib/store/cart-slice";
import { addressSchema, type AddressInput } from "@/lib/validations/order";
import { formatCurrency, cn } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD = 99;
const FLAT_SHIPPING = 9;

interface SavedAddress extends AddressInput {
  id: string;
  isDefault?: boolean;
}

export function CheckoutClient({
  savedAddresses,
  defaultName,
}: {
  savedAddresses: SavedAddress[];
  defaultName?: string;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const coupon = useAppSelector(selectCoupon);

  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | undefined>();
  const [useSaved, setUseSaved] = useState<string | null>(
    savedAddresses.find((a) => a.isDefault)?.id ?? savedAddresses[0]?.id ?? null
  );
  const [saveAddress, setSaveAddress] = useState(false);

  const showNewForm = useSaved === null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressInput & { notes?: string }>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: defaultName ?? "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
    },
  });

  const discount = coupon?.discount ?? 0;
  const shipping =
    subtotal === 0
      ? 0
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING;
  const total = Math.max(0, subtotal - discount + shipping);

  const summaryRows = useMemo(
    () => [
      { label: "Subtotal", value: formatCurrency(subtotal) },
      ...(discount > 0
        ? [
            {
              label: `Discount (${coupon!.code})`,
              value: `− ${formatCurrency(discount)}`,
              accent: true,
            },
          ]
        : []),
      {
        label: "Shipping",
        value: shipping === 0 ? "Free" : formatCurrency(shipping),
      },
    ],
    [subtotal, discount, shipping, coupon]
  );

  const placeOrder = (formAddress: AddressInput) => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setServerError(undefined);
    const chosenAddress: AddressInput = (() => {
      if (useSaved) {
        const a = savedAddresses.find((x) => x.id === useSaved)!;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, isDefault, ...rest } = a;
        return rest;
      }
      return formAddress;
    })();

    startTransition(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              variant: i.variant,
            })),
            address: chosenAddress,
            saveAddress: !useSaved && saveAddress,
            paymentMethod: "COD",
            couponCode: coupon?.code,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setServerError(data.error ?? "Could not place your order");
          return;
        }
        dispatch(clearCart());
        toast.success("Order placed", {
          description: `Confirmation ${data.order.orderNumber}`,
        });
        router.push(`/checkout/success?orderNumber=${encodeURIComponent(data.order.orderNumber)}`);
      } catch (err) {
        console.error(err);
        setServerError("Network error — please try again");
      }
    });
  };

  if (items.length === 0) {
    return (
      <Card className="text-center p-12">
        <PackageCheck className="mx-auto h-10 w-10 text-primary" />
        <h2 className="mt-4 font-display text-2xl font-semibold">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-on-surface-variant/80">
          Add a product first — then checkout will appear here.
        </p>
        <Button asChild className="mt-6">
          <a href="/shop">
            Browse the showroom
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </Card>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // When the user picked one of their saved addresses we skip the
        // RHF-driven form validation entirely — the address fields are blank
        // because the form is hidden, so handleSubmit() would otherwise fail
        // silently and the click would do nothing.
        if (useSaved) {
          placeOrder({} as AddressInput);
        } else {
          void handleSubmit(placeOrder)(e);
        }
      }}
      className="grid gap-10 lg:grid-cols-[1.2fr_1fr]"
    >
      <div className="flex flex-col gap-8">
        {/* 1. Address */}
        <Section
          step={1}
          icon={<MapPin className="h-4 w-4" />}
          title="Shipping address"
          subtitle="Where should we send it?"
        >
          {savedAddresses.length > 0 && (
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              {savedAddresses.map((a) => {
                const active = useSaved === a.id;
                return (
                  <button
                    type="button"
                    key={a.id}
                    onClick={() => setUseSaved(a.id)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-2xl border p-4 text-left text-sm transition-all",
                      active
                        ? "border-primary bg-[color-mix(in_srgb,var(--c-primary-container)_10%,transparent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-primary)_15%,transparent)]"
                        : "border-[var(--c-glass-border)] hover:border-[var(--c-glass-border-strong)]"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-on-surface">
                        {a.fullName}
                      </span>
                      {a.isDefault && <Badge variant="primary">Default</Badge>}
                    </span>
                    <span className="text-on-surface-variant/80">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}
                    </span>
                    <span className="text-on-surface-variant/80">
                      {a.city}, {a.state} {a.postalCode}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setUseSaved(null)}
                className={cn(
                  "flex items-center justify-center rounded-2xl border-2 border-dashed p-4 text-sm transition-all",
                  showNewForm
                    ? "border-primary text-primary"
                    : "border-[var(--c-glass-border-strong)] text-on-surface-variant hover:text-on-surface"
                )}
              >
                + New address
              </button>
            </div>
          )}

          {showNewForm && (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" error={errors.fullName?.message} className="sm:col-span-2">
                <Input placeholder="Ada Lovelace" {...register("fullName")} />
              </FormField>
              <FormField label="Phone" error={errors.phone?.message}>
                <Input placeholder="+1 555 0123" {...register("phone")} />
              </FormField>
              <FormField label="Country" error={errors.country?.message}>
                <Input {...register("country")} />
              </FormField>
              <FormField label="Address line 1" error={errors.line1?.message} className="sm:col-span-2">
                <Input placeholder="221B Baker Street" {...register("line1")} />
              </FormField>
              <FormField label="Address line 2" error={errors.line2?.message} className="sm:col-span-2">
                <Input placeholder="Apt 4, Floor 12 (optional)" {...register("line2")} />
              </FormField>
              <FormField label="City" error={errors.city?.message}>
                <Input {...register("city")} />
              </FormField>
              <FormField label="State / Region" error={errors.state?.message}>
                <Input {...register("state")} />
              </FormField>
              <FormField label="Postal code" error={errors.postalCode?.message}>
                <Input {...register("postalCode")} />
              </FormField>
              <label className="flex items-center gap-2 text-xs text-on-surface-variant/80 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--c-glass-border)] accent-[var(--c-primary)]"
                />
                Save this address for next time
              </label>
            </div>
          )}
        </Section>

        {/* 2. Shipping method */}
        <Section
          step={2}
          icon={<Truck className="h-4 w-4" />}
          title="Shipping method"
          subtitle="Free over $99 · insured worldwide"
        >
          <div className="rounded-2xl border border-primary bg-[color-mix(in_srgb,var(--c-primary-container)_10%,transparent)] p-4 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">VoltExpress · 3–5 business days</p>
                <p className="text-xs text-on-surface-variant/80">
                  Tracking number sent the moment your order ships.
                </p>
              </div>
              <span className="text-sm font-semibold">
                {shipping === 0 ? "Free" : formatCurrency(shipping)}
              </span>
            </div>
          </div>
        </Section>

        {/* 3. Payment */}
        <Section
          step={3}
          icon={<CreditCard className="h-4 w-4" />}
          title="Payment"
          subtitle="Cash on delivery — Stripe coming soon"
        >
          <div className="rounded-2xl border border-primary bg-[color-mix(in_srgb,var(--c-primary-container)_10%,transparent)] p-4 text-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[image:var(--grad-brand)] text-white">
                  <BadgeCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">Cash on delivery</p>
                  <p className="text-xs text-on-surface-variant/80">
                    Pay with cash or card to the courier on arrival.
                  </p>
                </div>
              </div>
              <Badge variant="primary">Selected</Badge>
            </div>
          </div>
        </Section>

        {/* 4. Notes */}
        <Section
          step={4}
          icon={<ShieldCheck className="h-4 w-4" />}
          title="Notes for the courier"
          subtitle="Optional"
        >
          <Textarea
            placeholder="Buzzer doesn't work, leave with the concierge…"
            {...register("notes" as any)}
          />
        </Section>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <Card className="flex flex-col gap-5">
          <h3 className="font-display text-lg font-semibold tracking-tight">
            Order summary
          </h3>

          <ul className="flex max-h-[40vh] flex-col gap-3 overflow-y-auto pr-1">
            {items.map((i) => (
              <li
                key={`${i.productId}-${i.variantKey ?? ""}`}
                className="grid grid-cols-[60px_1fr_auto] items-center gap-3"
              >
                <ProductThumb
                  src={i.imageUrl}
                  seed={i.slug}
                  alt={i.name}
                  className="aspect-square rounded-xl"
                  sizes="60px"
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold">{i.name}</p>
                  <p className="text-xs text-on-surface-variant/70">
                    {i.variant ? `${i.variant} · ` : ""}× {i.quantity}
                  </p>
                </div>
                <Price amount={i.price * i.quantity} size="sm" />
              </li>
            ))}
          </ul>

          <CouponInput />

          <dl className="flex flex-col gap-1.5 text-sm border-t border-[var(--c-glass-border)] pt-4">
            {summaryRows.map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <dt className="text-on-surface-variant">{r.label}</dt>
                <dd className={r.accent ? "text-primary" : "text-on-surface"}>
                  {r.value}
                </dd>
              </div>
            ))}
            <div className="my-2 h-px bg-[var(--c-glass-border)]" />
            <div className="flex items-center justify-between">
              <dt className="font-display text-base font-semibold">Total</dt>
              <dd className="font-display text-lg font-semibold">
                {formatCurrency(total)}
              </dd>
            </div>
          </dl>

          {serverError && (
            <p className="text-sm text-error" role="alert">
              {serverError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={pending} className="w-full">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Place order · {formatCurrency(total)}
          </Button>

          <p className="text-center text-[11px] text-on-surface-variant/60">
            By placing this order you agree to our{" "}
            <a href="/terms" className="underline">terms</a> and{" "}
            <a href="/privacy" className="underline">privacy policy</a>.
          </p>
        </Card>
      </aside>
    </form>
  );
}

function Section({
  step,
  icon,
  title,
  subtitle,
  children,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-6 backdrop-blur-xl">
      <div className="mb-5 flex items-center gap-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[image:var(--grad-brand)] font-display text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
            <span className="text-primary">{icon}</span>
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-on-surface-variant/70">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function FormField({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label>{label}</Label>
      {children}
      {error && (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
