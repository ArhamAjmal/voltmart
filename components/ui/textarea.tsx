import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[120px] w-full rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-input-bg)] px-5 py-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none transition-all duration-300",
        "focus:border-primary focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--c-primary)_18%,transparent),0_0_24px_-4px_color-mix(in_srgb,var(--c-primary)_50%,transparent)]",
        "disabled:cursor-not-allowed disabled:opacity-50 resize-y",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";
