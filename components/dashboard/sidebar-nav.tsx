"use client";

import { usePathname } from "next/navigation";
import {
  DashboardShell,
  type SidebarSection,
} from "./dashboard-shell";

export function DashboardSidebar({
  title,
  subtitle,
  brandLabel,
  sections,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  brandLabel: string;
  sections: SidebarSection[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      brandLabel={brandLabel}
      sections={sections}
      pathname={pathname ?? ""}
      actions={actions}
    >
      {children}
    </DashboardShell>
  );
}
