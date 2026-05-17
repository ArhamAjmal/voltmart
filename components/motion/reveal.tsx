"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { easeOutExpo } from "@/lib/motion";

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Vertical offset (px) to translate from. Default 24. */
  y?: number;
  /** Delay in ms before animation begins. */
  delay?: number;
  /** Duration in seconds. */
  duration?: number;
  /** Margin around the viewport before triggering — negative shrinks the trigger area. */
  rootMargin?: string;
  /** Replay every time the element re-enters. Default false (one-shot). */
  repeat?: boolean;
  as?: "div" | "section" | "header" | "article" | "ul" | "li";
}

export function Reveal({
  children,
  y = 24,
  delay = 0,
  duration = 0.7,
  rootMargin = "-10% 0px -5% 0px",
  repeat = false,
  className,
  as = "div",
  ...rest
}: RevealProps) {
  const reduce = useReducedMotion();
  const variants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : y },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : duration,
        delay: delay / 1000,
        ease: easeOutExpo,
      },
    },
  };

  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial="hidden"
      whileInView="show"
      viewport={{ once: !repeat, margin: rootMargin as `-${number}% 0px -${number}% 0px` }}
      variants={variants}
      className={className}
      {...(rest as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </Comp>
  );
}
