import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Package,
  PackageCheck,
  Truck,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProductThumb } from "@/components/store/product-thumb";
import { formatCurrency, cn } from "@/lib/utils";

const STATUS_FLOW = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const order = await prisma.order.findFirst({
    where: { id, userId: session!.user.id },
    include: {
      address: true,
      items: {
        include: {
          product: {
            select: {
              name: true,
              slug: true,
              images: { take: 1 },
            },
          },
        },
      },
    },
  });
  if (!order) notFound();

  const statusIndex = STATUS_FLOW.indexOf(order.status as never);
  const isCancelled = order.status === "CANCELLED" || order.status === "REFUNDED";

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
              Order
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight">
              {order.orderNumber}
            </h2>
            <p className="mt-1 text-xs text-on-surface-variant/70">
              Placed{" "}
              {new Date(order.createdAt).toLocaleString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
          <Badge
            variant={
              order.status === "DELIVERED"
                ? "tertiary"
                : isCancelled
                ? "danger"
                : "primary"
            }
          >
            {order.status}
          </Badge>
        </div>

        {!isCancelled && (
          <ol className="grid grid-cols-4 gap-2">
            {STATUS_FLOW.map((s, i) => {
              const done = i <= statusIndex;
              const Icon =
                s === "PENDING"
                  ? Circle
                  : s === "PROCESSING"
                  ? Package
                  : s === "SHIPPED"
                  ? Truck
                  : PackageCheck;
              return (
                <li key={s} className="flex flex-col items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all",
                      done
                        ? "border-primary bg-[image:var(--grad-brand)] text-white shadow-[0_0_18px_-4px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)]"
                        : "border-[var(--c-glass-border)] text-on-surface-variant/60"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <p
                    className={cn(
                      "text-[10px] uppercase tracking-[0.15em]",
                      done ? "text-on-surface" : "text-on-surface-variant/60"
                    )}
                  >
                    {s}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Items */}
        <Card>
          <h3 className="font-display text-base font-semibold">Items</h3>
          <ul className="mt-4 flex flex-col gap-3">
            {order.items.map((i) => (
              <li
                key={i.id}
                className="grid grid-cols-[64px_1fr_auto] items-center gap-3"
              >
                <ProductThumb
                  src={i.product.images[0]?.url}
                  seed={i.product.slug}
                  alt={i.product.name}
                  className="aspect-square rounded-xl"
                  sizes="64px"
                />
                <div>
                  <Link
                    href={`/products/${i.product.slug}`}
                    className="line-clamp-2 text-sm font-semibold hover:text-primary"
                  >
                    {i.product.name}
                  </Link>
                  <p className="text-xs text-on-surface-variant/70">
                    {i.variant ? `${i.variant} · ` : ""}× {i.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  {formatCurrency(i.price * i.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-1.5 border-t border-[var(--c-glass-border)] pt-4 text-sm">
            <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
            {order.discount > 0 && (
              <Row
                label="Discount"
                value={`− ${formatCurrency(order.discount)}`}
                accent
              />
            )}
            <Row
              label="Shipping"
              value={order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}
            />
            <div className="my-2 h-px bg-[var(--c-glass-border)]" />
            <Row
              label="Total"
              value={formatCurrency(order.total)}
              emphasis
            />
          </div>
        </Card>

        {/* Shipping address + payment */}
        <div className="flex flex-col gap-6">
          <Card>
            <h3 className="font-display text-base font-semibold">Shipping address</h3>
            <div className="mt-3 text-sm text-on-surface-variant/85 leading-relaxed">
              <p className="font-semibold text-on-surface">{order.address.fullName}</p>
              <p>{order.address.line1}</p>
              {order.address.line2 && <p>{order.address.line2}</p>}
              <p>
                {order.address.city}, {order.address.state} {order.address.postalCode}
              </p>
              <p>{order.address.country}</p>
              <p className="mt-2">{order.address.phone}</p>
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-base font-semibold">Payment</h3>
            <p className="mt-3 text-sm">
              <Badge variant="primary">Cash on delivery</Badge>
            </p>
            {order.notes && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/60">
                  Notes
                </p>
                <p className="mt-1 text-sm text-on-surface-variant/85">{order.notes}</p>
              </div>
            )}
          </Card>

          <Button asChild variant="glass">
            <Link href="/dashboard/orders">← All orders</Link>
          </Button>
        </div>
      </div>
    </div>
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
      <span
        className={
          emphasis ? "font-display text-base font-semibold" : "text-on-surface-variant"
        }
      >
        {label}
      </span>
      <span
        className={cn(
          emphasis && "font-display text-lg font-semibold",
          accent && "text-primary"
        )}
      >
        {value}
      </span>
    </div>
  );
}
