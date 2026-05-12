import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-12 w-full rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-input-bg)] px-5 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none transition-all duration-300",
        "focus:border-primary focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--c-primary)_18%,transparent),0_0_24px_-4px_color-mix(in_srgb,var(--c-primary)_50%,transparent)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
