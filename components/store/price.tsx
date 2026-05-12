import { cn, formatCurrency } from "@/lib/utils";

export function Price({
  amount,
  compareAt,
  className,
  size = "md",
}: {
  amount: number;
  compareAt?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const hasDiscount = typeof compareAt === "number" && compareAt > amount;
  const off = hasDiscount
    ? Math.round(((compareAt! - amount) / compareAt!) * 100)
    : 0;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span
        className={cn(
          "font-display font-semibold tracking-tight text-on-surface",
          size === "sm" && "text-base",
          size === "md" && "text-xl",
          size === "lg" && "text-3xl"
        )}
      >
        {formatCurrency(amount)}
      </span>
      {hasDiscount && (
        <>
          <span
            className={cn(
              "text-on-surface-variant/60 line-through",
              size === "sm" && "text-xs",
              size === "md" && "text-sm",
              size === "lg" && "text-base"
            )}
          >
            {formatCurrency(compareAt!)}
          </span>
          <span
            className={cn(
              "rounded-full bg-[color-mix(in_srgb,var(--c-primary-container)_22%,transparent)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary",
              size === "lg" && "text-xs px-3 py-1"
            )}
          >
            −{off}%
          </span>
        </>
      )}
    </div>
  );
}
