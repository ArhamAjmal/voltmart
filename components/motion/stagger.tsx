"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { easeOutExpo } from "@/lib/motion";

export function StaggerGroup({
  children,
  delay = 0.08,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "ul" | "ol";
}) {
  const reduce = useReducedMotion();
  const variants: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : delay,
        delayChildren: 0.05,
      },
    },
  };
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={variants}
      className={className}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({
  children,
  y = 18,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  y?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const reduce = useReducedMotion();
  const variants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.6, ease: easeOutExpo },
    },
  };
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp variants={variants} className={className}>
      {children}
    </Comp>
  );
}
