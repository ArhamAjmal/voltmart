import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function buildHref(searchParams: Record<string, string | string[] | undefined>, page: number) {
  const p = new URLSearchParams();
  Object.entries(searchParams).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((vv) => p.append(k, vv));
    else if (v) p.set(k, v);
  });
  if (page === 1) p.delete("page");
  else p.set("page", String(page));
  const q = p.toString();
  return q ? `?${q}` : "";
}

export function Pagination({
  page,
  pageCount,
  searchParams,
}: {
  page: number;
  pageCount: number;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (pageCount <= 1) return null;

  const pages: (number | "…")[] = [];
  const push = (n: number | "…") => pages.push(n);
  push(1);
  if (page > 3) push("…");
  for (let i = Math.max(2, page - 1); i <= Math.min(pageCount - 1, page + 1); i++) {
    push(i);
  }
  if (page < pageCount - 2) push("…");
  if (pageCount > 1) push(pageCount);

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Pagination">
      <PageLink
        disabled={page === 1}
        href={buildHref(searchParams, page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </PageLink>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-sm text-on-surface-variant/60">
            …
          </span>
        ) : (
          <PageLink key={p} href={buildHref(searchParams, p)} active={p === page}>
            {p}
          </PageLink>
        )
      )}
      <PageLink
        disabled={page === pageCount}
        href={buildHref(searchParams, page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  active,
  disabled,
  children,
  ...rest
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLAnchorElement>) {
  const base =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm transition-all";
  const cls = cn(
    base,
    active
      ? "bg-[image:var(--grad-brand)] text-white shadow-[0_0_24px_-6px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)]"
      : "border border-[var(--c-glass-border)] text-on-surface-variant hover:text-on-surface hover:border-[var(--c-glass-border-strong)]",
    disabled && "pointer-events-none opacity-40"
  );
  if (disabled) return <span className={cls}>{children}</span>;
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}
