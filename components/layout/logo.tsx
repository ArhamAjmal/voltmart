import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="VoltStore home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[image:var(--grad-brand)] shadow-[0_8px_24px_-6px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)] transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.45)]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13.5 2 4 14h6l-1.5 8L20 10h-6l-.5-8Z" />
        </svg>
        <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/15" />
      </span>
      {showWordmark && (
        <span className="hidden font-display text-lg font-bold tracking-tight xs:inline">
          Volt<span className="text-gradient-brand">Store</span>
        </span>
      )}
    </Link>
  );
}
