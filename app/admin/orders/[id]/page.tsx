import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductThumb } from "@/components/store/product-thumb";
import { OrderStatusForm } from "./status-form";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      address: true,
      user: {
        select: { id: true, email: true, firstName: true, lastName: true },
      },
      items: {
        include: {
          product: {
            select: { name: true, slug: true, images: { take: 1 } },
          },
        },
      },
    },
  });
  if (!order) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Card>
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
              })}
              {" · "}
              <span className="text-on-surface">
                {[order.user.firstName, order.user.lastName]
                  .filter(Boolean)
                  .join(" ") || order.user.email}
              </span>
              {" — "}
              {order.user.email}
            </p>
          </div>
          <Badge variant="primary">{order.status}</Badge>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h3 className="font-display text-base font-semibold">Items</h3>
          <ul className="mt-4 flex flex-col gap-3">
            {order.items.map((i) => (
              <li
                key={i.id}
                className="grid grid-cols-[56px_1fr_auto] items-center gap-3"
              >
                <ProductThumb
                  src={i.product.images[0]?.url}
                  seed={i.product.slug}
                  alt={i.product.name}
                  className="aspect-square rounded-xl"
                  sizes="56px"
                />
                <div>
                  <Link
                    href={`/products/${i.product.slug}`}
                    className="line-clamp-2 text-sm font-semibold hover:text-primary"
                  >
                    {i.product.name}
                  </Link>
                  <p className="text-xs text-on-surface-variant/70">
                    {i.variant ? `${i.variant} · ` : ""}× {i.quantity} ·{" "}
                    {formatCurrency(i.price)} each
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatCurrency(i.price * i.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-y-1 text-sm border-t border-[var(--c-glass-border)] pt-4">
            <p className="text-on-surface-variant">Subtotal</p>
            <p className="text-right tabular-nums">
              {formatCurrency(order.subtotal)}
            </p>
            {order.discount > 0 && (
              <>
                <p className="text-on-surface-variant">Discount</p>
                <p className="text-right tabular-nums text-primary">
                  − {formatCurrency(order.discount)}
                </p>
              </>
            )}
            <p className="text-on-surface-variant">Shipping</p>
            <p className="text-right tabular-nums">
              {order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}
            </p>
            <p className="mt-2 font-display text-base font-semibold border-t border-[var(--c-glass-border)] pt-2">
              Total
            </p>
            <p className="mt-2 text-right font-display text-base font-semibold border-t border-[var(--c-glass-border)] pt-2 tabular-nums">
              {formatCurrency(order.total)}
            </p>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <h3 className="font-display text-base font-semibold">Update status</h3>
            <OrderStatusForm
              id={order.id}
              currentStatus={order.status}
              currentNotes={order.notes ?? ""}
            />
          </Card>

          <Card>
            <h3 className="font-display text-base font-semibold">Shipping address</h3>
            <div className="mt-3 text-sm text-on-surface-variant/85 leading-relaxed">
              <p className="font-semibold text-on-surface">
                {order.address.fullName}
              </p>
              <p>{order.address.line1}</p>
              {order.address.line2 && <p>{order.address.line2}</p>}
              <p>
                {order.address.city}, {order.address.state}{" "}
                {order.address.postalCode}
              </p>
              <p>{order.address.country}</p>
              <p className="mt-2">{order.address.phone}</p>
            </div>
          </Card>

          <Button asChild variant="glass">
            <Link href="/admin/orders">← All orders</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
