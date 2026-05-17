"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-tight transition-all duration-300 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.98] active:duration-75 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "rounded-full text-white bg-[image:var(--grad-brand)] shadow-[var(--glow-primary)] hover:-translate-y-0.5 hover:shadow-[0_12px_40px_-8px_rgba(192,38,211,0.6),0_0_56px_-12px_rgba(253,169,255,0.5)] active:translate-y-0",
        glass:
          "rounded-full text-on-surface border border-[var(--c-glass-border-strong)] bg-[var(--c-glass)] backdrop-blur-xl hover:bg-[var(--c-glass-strong)] hover:border-primary/40 hover:shadow-[0_0_24px_-8px_var(--c-primary)] hover:-translate-y-0.5",
        ghost:
          "rounded-full text-on-surface-variant hover:text-on-surface hover:bg-[var(--c-glass)]",
        outline:
          "rounded-full text-on-surface border border-[var(--c-glass-border)] hover:border-primary hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
        destructive:
          "rounded-full text-white bg-error-container hover:opacity-90 shadow-[0_8px_28px_-8px_rgba(147,0,10,0.6)]",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-sm",
        lg: "h-14 px-8 text-base",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
