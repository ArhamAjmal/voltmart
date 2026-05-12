import { redirect } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  User,
} from "lucide-react";

import { auth } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/dashboard");

  const firstName =
    session.user.name?.split(" ")[0] ??
    session.user.email?.split("@")[0] ??
    "there";

  return (
    <DashboardSidebar
      title={`Welcome back, ${firstName}`}
      subtitle="Track orders, manage your profile, and keep your wishlist organized."
      brandLabel="Your account"
      sections={[
        {
          items: [
            {
              href: "/dashboard",
              label: "Overview",
              icon: <LayoutDashboard className="h-4 w-4" />,
            },
            {
              href: "/dashboard/orders",
              label: "Orders",
              icon: <Package className="h-4 w-4" />,
            },
            {
              href: "/dashboard/addresses",
              label: "Addresses",
              icon: <MapPin className="h-4 w-4" />,
            },
            {
              href: "/dashboard/profile",
              label: "Profile",
              icon: <User className="h-4 w-4" />,
            },
            {
              href: "/wishlist",
              label: "Wishlist",
              icon: <Heart className="h-4 w-4" />,
            },
          ],
        },
      ]}
    >
      {children}
    </DashboardSidebar>
  );
}
