import { prisma } from "@/lib/prisma";
import { UsersTable, type AdminUserRow } from "./users-table";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      name: true,
      role: true,
      isBlocked: true,
      isVerified: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  const rows: AdminUserRow[] = users.map((u) => ({
    id: u.id,
    email: u.email,
    name:
      u.name ??
      [u.firstName, u.lastName].filter(Boolean).join(" ") ??
      "—",
    role: u.role,
    isBlocked: u.isBlocked,
    isVerified: u.isVerified,
    orders: u._count.orders,
    createdAt: u.createdAt.toISOString(),
  }));

  return <UsersTable rows={rows} />;
}
