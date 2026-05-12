import Link from "next/link";
import {
  Camera,
  Gamepad2,
  Headphones,
  Home,
  Laptop,
  Smartphone,
  Watch,
  type LucideIcon,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  laptop: Laptop,
  headphones: Headphones,
  "gamepad-2": Gamepad2,
  watch: Watch,
  camera: Camera,
  home: Home,
};

export function CategoryTile({
  slug,
  name,
  icon,
  count,
  className,
}: {
  slug: string;
  name: string;
  icon?: string | null;
  count?: number;
  className?: string;
}) {
  const Icon = (icon && ICONS[icon]) || Zap;
  return (
    <Link
      href={`/shop?category=${slug}`}
      className={cn(
        "group relative flex aspect-square flex-col items-start justify-between overflow-hidden rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 backdrop-blur-xl transition-all duration-500 ease-[var(--ease-out-expo)]",
        "hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--c-primary)_40%,transparent)] hover:shadow-[0_24px_56px_-28px_color-mix(in_srgb,var(--c-primary-container)_55%,transparent)]",
        className
      )}
    >
      <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--c-primary-container)_45%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--grad-brand)] text-white shadow-[0_0_20px_-6px_color-mix(in_srgb,var(--c-primary)_55%,transparent)]">
        <Icon className="h-5 w-5" />
      </span>
      <div className="relative">
        <p className="font-display text-base font-semibold tracking-tight">
          {name}
        </p>
        {typeof count === "number" && (
          <p className="text-xs text-on-surface-variant/70">
            {count} product{count === 1 ? "" : "s"}
          </p>
        )}
      </div>
    </Link>
  );
}
