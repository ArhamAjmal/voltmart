import Link from "next/link";
import { ArrowRight, Heart, Package, Truck, Wallet } from "lucide-react";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/dashboard/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export default async function DashboardOverview() {
  const session = await auth();
  const userId = session!.user.id;

  const [orders, totals, recent] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.aggregate({
      where: { userId },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        items: { take: 1, include: { product: { select: { name: true } } } },
      },
    }),
  ]);

  const inFlight = await prisma.order.count({
    where: {
      userId,
      status: { in: ["PENDING", "PROCESSING", "SHIPPED"] },
    },
  });

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total orders"
          value={String(orders)}
          icon={<Package className="h-4 w-4" />}
        />
        <StatCard
          label="In transit"
          value={String(inFlight)}
          icon={<Truck className="h-4 w-4" />}
        />
        <StatCard
          label="Lifetime spend"
          value={formatCurrency(totals._sum.total ?? 0)}
          icon={<Wallet className="h-4 w-4" />}
        />
        <StatCard
          label="Saved items"
          value="↗"
          delta="See wishlist"
          icon={<Heart className="h-4 w-4" />}
        />
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            Recent orders
          </h2>
          <Button asChild variant="glass" size="sm">
            <Link href="/dashboard/orders">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {recent.length === 0 ? (
          <Card>
            <p className="text-sm text-on-surface-variant/80">
              You haven&apos;t placed any orders yet.{" "}
              <Link href="/shop" className="text-primary hover:underline">
                Start shopping →
              </Link>
            </p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {recent.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/dashboard/orders/${o.id}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-4 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-4 backdrop-blur-xl transition-all hover:border-primary/40"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold">
                        {o.orderNumber}
                      </span>
                      <Badge variant={STATUS_COLORS[o.status]}>{o.status}</Badge>
                    </div>
                    <p className="text-xs text-on-surface-variant/70">
                      {o.items.length} item{o.items.length === 1 ? "" : "s"} ·{" "}
                      {new Date(o.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-base font-semibold">
                      {formatCurrency(o.total)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs text-primary">
                      View
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
