import { redirect } from "next/navigation";
import {
  BadgePercent,
  Boxes,
  Layers,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tag,
  Users,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar-nav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <DashboardSidebar
      title="Admin"
      subtitle="Operate VoltStore — products, orders, customers, growth."
      brandLabel="Admin panel"
      sections={[
        {
          items: [
            {
              href: "/admin",
              label: "Overview",
              icon: <LayoutDashboard className="h-4 w-4" />,
            },
            {
              href: "/admin/orders",
              label: "Orders",
              icon: <ShoppingCart className="h-4 w-4" />,
            },
            {
              href: "/admin/products",
              label: "Products",
              icon: <Package className="h-4 w-4" />,
            },
            {
              href: "/admin/users",
              label: "Customers",
              icon: <Users className="h-4 w-4" />,
            },
          ],
        },
        {
          title: "Catalog",
          items: [
            {
              href: "/admin/categories",
              label: "Categories",
              icon: <Layers className="h-4 w-4" />,
            },
            {
              href: "/admin/brands",
              label: "Brands",
              icon: <Boxes className="h-4 w-4" />,
            },
            {
              href: "/admin/coupons",
              label: "Coupons",
              icon: <BadgePercent className="h-4 w-4" />,
            },
          ],
        },
        {
          title: "Public",
          items: [
            {
              href: "/shop",
              label: "Open storefront",
              icon: <Tag className="h-4 w-4" />,
            },
          ],
        },
      ]}
    >
      {children}
    </DashboardSidebar>
  );
}
