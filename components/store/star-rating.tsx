import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  reviewCount,
  className,
  size = "sm",
}: {
  rating: number;
  reviewCount?: number;
  className?: string;
  size?: "xs" | "sm" | "md";
}) {
  const px = size === "md" ? 16 : size === "sm" ? 13 : 11;
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-on-surface-variant",
        className
      )}
    >
      <span className="inline-flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => {
          const filled = i < Math.round(rating);
          return (
            <Star
              key={i}
              width={px}
              height={px}
              className={cn(
                filled
                  ? "fill-primary text-primary drop-shadow-[0_0_6px_color-mix(in_srgb,var(--c-primary)_50%,transparent)]"
                  : "text-outline/60"
              )}
            />
          );
        })}
      </span>
      <span className="font-semibold text-on-surface">{rating.toFixed(1)}</span>
      {typeof reviewCount === "number" && (
        <span className="text-on-surface-variant/60">({reviewCount})</span>
      )}
    </div>
  );
}
