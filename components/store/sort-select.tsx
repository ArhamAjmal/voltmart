"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";

const OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low → high" },
  { value: "price-desc", label: "Price: high → low" },
  { value: "rating", label: "Top rated" },
  { value: "popular", label: "Most reviewed" },
];

export function SortSelect({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = new URLSearchParams(params.toString());
    if (e.target.value === "newest") next.delete("sort");
    else next.set("sort", e.target.value);
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  };

  return (
    <label className="relative inline-flex items-center">
      <select
        value={current}
        onChange={onChange}
        className="h-10 appearance-none rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-4 pr-9 text-sm text-on-surface backdrop-blur-xl outline-none transition-colors focus:border-primary"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value} className="bg-[var(--c-surface)] text-on-surface">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-on-surface-variant/70" />
    </label>
  );
}
