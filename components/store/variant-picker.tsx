"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  type: string;
  value: string;
  hex?: string | null;
  stock: number;
  price?: number | null;
}

export function VariantPicker({ variants }: { variants: Variant[] }) {
  const groups = new Map<string, Variant[]>();
  for (const v of variants) {
    if (!groups.has(v.type)) groups.set(v.type, []);
    groups.get(v.type)!.push(v);
  }

  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    groups.forEach((vals, type) => {
      const first = vals.find((v) => v.stock > 0) ?? vals[0];
      if (first) init[type] = first.id;
    });
    return init;
  });

  if (groups.size === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      {Array.from(groups.entries()).map(([type, items]) => (
        <div key={type} className="flex flex-col gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/70">
            {type}
            <span className="ml-2 text-on-surface">
              {items.find((v) => v.id === selection[type])?.value}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {items.map((v) => {
              const isActive = selection[type] === v.id;
              const isOOS = v.stock <= 0;
              const isColor = type.toLowerCase() === "color" && v.hex;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={isOOS}
                  onClick={() => setSelection((s) => ({ ...s, [type]: v.id }))}
                  className={cn(
                    "group relative inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all",
                    isActive
                      ? "border-primary text-on-surface shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-primary)_18%,transparent)]"
                      : "border-[var(--c-glass-border)] text-on-surface-variant hover:border-[var(--c-glass-border-strong)] hover:text-on-surface",
                    isOOS && "opacity-40 line-through cursor-not-allowed"
                  )}
                  aria-pressed={isActive}
                >
                  {isColor && (
                    <span
                      className="h-4 w-4 rounded-full border border-white/20"
                      style={{ background: v.hex! }}
                    />
                  )}
                  {v.value}
                  {isActive && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
