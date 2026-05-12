import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--c-chip-bg)] text-on-surface-variant border border-[var(--c-glass-border)]",
        primary:
          "bg-[color-mix(in_srgb,var(--c-primary-container)_18%,transparent)] text-primary border border-[color-mix(in_srgb,var(--c-primary)_35%,transparent)]",
        tertiary:
          "bg-[color-mix(in_srgb,var(--c-tertiary)_15%,transparent)] text-tertiary border border-[color-mix(in_srgb,var(--c-tertiary)_35%,transparent)]",
        success:
          "bg-[color-mix(in_srgb,var(--c-tertiary)_15%,transparent)] text-tertiary border border-[color-mix(in_srgb,var(--c-tertiary)_35%,transparent)]",
        danger:
          "bg-[color-mix(in_srgb,var(--c-error)_22%,transparent)] text-error border border-[color-mix(in_srgb,var(--c-error)_45%,transparent)]",
        outline:
          "border border-[var(--c-glass-border-strong)] text-on-surface",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
