import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/container";

export interface SidebarItem {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

export function DashboardShell({
  title,
  subtitle,
  brandLabel,
  sections,
  pathname,
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  brandLabel: string;
  sections: SidebarSection[];
  pathname: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Container className="py-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="glass rounded-[24px] p-3">
            <p className="px-3 pb-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant/70">
              {brandLabel}
            </p>
            {sections.map((s, i) => (
              <div key={i} className={cn(i > 0 && "mt-3 border-t border-[var(--c-glass-border)] pt-3")}>
                {s.title && (
                  <p className="px-3 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-on-surface-variant/50">
                    {s.title}
                  </p>
                )}
                <ul className="flex flex-col gap-0.5">
                  {s.items.map((item) => {
                    const active =
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        item.href !== "/admin" &&
                        pathname.startsWith(item.href));
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            "group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-[image:var(--grad-brand)] text-white shadow-[0_8px_24px_-12px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)]"
                              : "text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-on-surface"
                          )}
                        >
                          <span className={cn(active ? "text-white" : "text-on-surface-variant/70")}>
                            {item.icon}
                          </span>
                          <span className="flex-1">{item.label}</span>
                          {item.badge !== undefined && (
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                active
                                  ? "bg-white/20 text-white"
                                  : "bg-[var(--c-glass)] text-on-surface-variant"
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-on-surface-variant/80">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </header>
          {children}
        </div>
      </div>
    </Container>
  );
}

export function StatCard({
  label,
  value,
  delta,
  icon,
  positive = true,
}: {
  label: string;
  value: string;
  delta?: string;
  icon?: ReactNode;
  positive?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 backdrop-blur-xl">
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/70">
          {label}
        </p>
        {icon && (
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-[0_0_18px_-4px_color-mix(in_srgb,var(--c-primary-container)_55%,transparent)]">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight">{value}</p>
      {delta && (
        <p className={cn("mt-1 text-xs", positive ? "text-tertiary" : "text-error")}>
          {delta}
        </p>
      )}
    </div>
  );
}
