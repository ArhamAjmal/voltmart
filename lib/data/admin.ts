import "server-only";
import { prisma } from "@/lib/prisma";

export async function getAdminAnalytics() {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const prevMonthAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    revenueAgg,
    revenuePrevAgg,
    ordersCount,
    ordersPrevCount,
    customersCount,
    productsCount,
    lowStock,
    pendingOrders,
    recentOrders,
    topProducts,
    dailyRevenue,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { createdAt: { gte: monthAgo }, status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: {
        createdAt: { gte: prevMonthAgo, lt: monthAgo },
        status: { not: "CANCELLED" },
      },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { createdAt: { gte: monthAgo } } }),
    prisma.order.count({
      where: { createdAt: { gte: prevMonthAgo, lt: monthAgo } },
    }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, firstName: true, lastName: true } },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.$queryRawUnsafe<{ d: Date; total: number }[]>(
      `
      SELECT date_trunc('day', "createdAt")::date AS d,
             COALESCE(SUM(total), 0)::float8 AS total
      FROM "Order"
      WHERE "createdAt" >= $1
        AND status <> 'CANCELLED'
      GROUP BY 1
      ORDER BY 1 ASC
      `,
      monthAgo
    ),
  ]);

  const topProductIds = topProducts.map((p) => p.productId);
  const topProductDetails = topProductIds.length
    ? await prisma.product.findMany({
        where: { id: { in: topProductIds } },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          brand: { select: { name: true } },
        },
      })
    : [];

  const topById = new Map(topProductDetails.map((p) => [p.id, p]));

  return {
    revenue: revenueAgg._sum.total ?? 0,
    revenuePrev: revenuePrevAgg._sum.total ?? 0,
    ordersCount,
    ordersPrevCount,
    customersCount,
    productsCount,
    lowStockCount: lowStock,
    pendingOrdersCount: pendingOrders,
    recentOrders,
    topProducts: topProducts.map((p) => ({
      productId: p.productId,
      quantitySold: p._sum.quantity ?? 0,
      product: topById.get(p.productId),
    })),
    dailyRevenue: dailyRevenue.map((d) => ({
      day: new Date(d.d).toISOString().slice(5, 10), // MM-DD
      total: Number(d.total),
    })),
  };
}
