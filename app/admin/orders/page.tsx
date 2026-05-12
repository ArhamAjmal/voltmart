import { prisma } from "@/lib/prisma";
import { OrdersTable, type AdminOrderRow } from "./orders-table";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      user: { select: { email: true, firstName: true, lastName: true } },
      items: { select: { id: true } },
    },
  });

  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerEmail: o.user.email,
    customerName:
      [o.user.firstName, o.user.lastName].filter(Boolean).join(" ") || "—",
    status: o.status,
    total: o.total,
    itemCount: o.items.length,
    createdAt: o.createdAt.toISOString(),
  }));

  return <OrdersTable rows={rows} />;
}
