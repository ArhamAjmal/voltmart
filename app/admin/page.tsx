import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";

import { StatCard } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { getAdminAnalytics } from "@/lib/data/admin";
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

function pctDelta(curr: number, prev: number) {
  if (prev === 0) return curr > 0 ? "+100%" : "0%";
  const d = ((curr - prev) / prev) * 100;
  return `${d >= 0 ? "+" : ""}${d.toFixed(1)}%`;
}

export default async function AdminOverview() {
  const a = await getAdminAnalytics();

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue · 30d"
          value={formatCurrency(a.revenue)}
          delta={`${pctDelta(a.revenue, a.revenuePrev)} vs prev 30d`}
          positive={a.revenue >= a.revenuePrev}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Orders · 30d"
          value={String(a.ordersCount)}
          delta={`${pctDelta(a.ordersCount, a.ordersPrevCount)} vs prev 30d`}
          positive={a.ordersCount >= a.ordersPrevCount}
          icon={<ShoppingCart className="h-4 w-4" />}
        />
        <StatCard
          label="Customers"
          value={String(a.customersCount)}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Active products"
          value={String(a.productsCount)}
          icon={<Package className="h-4 w-4" />}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">
                Revenue · last 30 days
              </h2>
              <p className="text-xs text-on-surface-variant/70">
                Daily revenue across all paid orders.
              </p>
            </div>
            <Button asChild variant="glass" size="sm">
              <Link href="/admin/orders">
                Orders
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-5">
            {a.dailyRevenue.length === 0 ? (
              <p className="py-12 text-center text-sm text-on-surface-variant/60">
                No revenue in the last 30 days yet.
              </p>
            ) : (
              <RevenueChart data={a.dailyRevenue} />
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--c-tertiary)_18%,transparent)] text-tertiary">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
                  Pending orders
                </p>
                <p className="font-display text-2xl font-bold">
                  {a.pendingOrdersCount}
                </p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--c-error)_18%,transparent)] text-error">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-on-surface-variant/60">
                  Low-stock SKUs (≤ 5)
                </p>
                <p className="font-display text-2xl font-bold">
                  {a.lowStockCount}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent orders</h2>
            <Button asChild variant="glass" size="sm">
              <Link href="/admin/orders">
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          {a.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-on-surface-variant/70">
              No orders yet.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {a.recentOrders.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-[var(--c-glass)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {o.orderNumber}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant/70">
                        {o.user.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={STATUS_COLORS[o.status]}>
                        {o.status}
                      </Badge>
                      <p className="font-display text-sm font-semibold">
                        {formatCurrency(o.total)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Top products · 30d</h2>
          {a.topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-on-surface-variant/70">
              No sales yet.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {a.topProducts.map((tp, i) => (
                <li
                  key={tp.productId}
                  className="grid grid-cols-[24px_1fr_auto] items-center gap-3 rounded-xl px-3 py-2"
                >
                  <span className="text-sm font-bold text-on-surface-variant/70">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {tp.product?.name ?? "—"}
                    </p>
                    <p className="truncate text-xs text-on-surface-variant/70">
                      {tp.product?.brand?.name ?? ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    {tp.quantitySold} sold
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </>
  );
}
