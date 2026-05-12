import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<
  string,
  "default" | "primary" | "tertiary" | "success" | "danger"
> = {
  PENDING: "default",
  PROCESSING: "primary",
  SHIPPED: "tertiary",
  DELIVERED: "success",
  CANCELLED: "danger",
  REFUNDED: "danger",
};

export default async function OrdersListPage() {
  const session = await auth();
  const orders = await prisma.order.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { name: true } } } },
    },
  });

  if (orders.length === 0) {
    return (
      <Card>
        <p className="text-sm text-on-surface-variant/80">
          You haven&apos;t placed any orders yet.
        </p>
        <Button asChild className="mt-4">
          <Link href="/shop">
            Browse the showroom
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {orders.map((o) => (
        <li key={o.id}>
          <Link
            href={`/dashboard/orders/${o.id}`}
            className="block rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 backdrop-blur-xl transition-all hover:border-primary/40"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display text-base font-semibold">
                    {o.orderNumber}
                  </p>
                  <Badge variant={STATUS_COLORS[o.status]}>{o.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-on-surface-variant/70">
                  Placed{" "}
                  {new Date(o.createdAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  · {o.items.length} item{o.items.length === 1 ? "" : "s"}
                </p>
              </div>
              <p className="font-display text-lg font-semibold">
                {formatCurrency(o.total)}
              </p>
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {o.items.slice(0, 4).map((i) => (
                <li
                  key={i.id}
                  className="rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-2.5 py-0.5 text-[11px] text-on-surface-variant"
                >
                  {i.product.name} × {i.quantity}
                </li>
              ))}
              {o.items.length > 4 && (
                <li className="rounded-full px-2.5 py-0.5 text-[11px] text-on-surface-variant/60">
                  +{o.items.length - 4} more
                </li>
              )}
            </ul>
          </Link>
        </li>
      ))}
    </ul>
  );
}
