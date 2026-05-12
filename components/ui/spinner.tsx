import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block h-5 w-5 rounded-full border-2 border-[var(--c-glass-border-strong)] border-t-primary animate-spin",
        className
      )}
    />
  );
}
