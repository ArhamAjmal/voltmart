"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, ArrowRight, Flame } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";

interface SearchHit {
  id: string;
  slug: string;
  name: string;
  price: number;
  brand?: { name: string } | null;
  category?: { name: string } | null;
  images?: { url: string }[];
}

const TRENDING = [
  "Voltify Pulse X",
  "Headphones",
  "Mechanical keyboard",
  "Smartwatch",
  "Mirrorless camera",
];

const CommandPaletteCtx = React.createContext<{
  open: boolean;
  setOpen: (b: boolean) => void;
} | null>(null);

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);

  // Global ⌘K / Ctrl+K shortcut
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <CommandPaletteCtx.Provider value={{ open, setOpen }}>
      {children}
      <CommandPaletteDialog />
    </CommandPaletteCtx.Provider>
  );
}

export function useCommandPalette() {
  const ctx = React.useContext(CommandPaletteCtx);
  if (!ctx)
    throw new Error("useCommandPalette must be used within CommandPaletteProvider");
  return ctx;
}

function CommandPaletteDialog() {
  const { open, setOpen } = useCommandPalette();
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [q, setQ] = React.useState("");
  const [hits, setHits] = React.useState<SearchHit[]>([]);
  const [loading, setLoading] = React.useState(false);

  // Debounced fetch
  React.useEffect(() => {
    if (!open) return;
    const term = q.trim();
    if (!term) {
      setHits([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(term)}&limit=6`,
          { signal: ctrl.signal }
        );
        const data = await res.json();
        setHits(data.products ?? []);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  // Reset when opening
  React.useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQ("");
      setHits([]);
    }
  }, [open]);

  const submitFreeText = () => {
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/shop?q=${encodeURIComponent(term)}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search VoltStore</DialogTitle>

        <div className="flex items-center gap-3 border-b border-[var(--c-glass-border)] px-5">
          <Search className="h-4 w-4 text-on-surface-variant/70" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitFreeText();
            }}
            placeholder="Search products, brands, categories…"
            className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-on-surface-variant/60"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-on-surface-variant/70" />}
          <kbd className="hidden rounded border border-[var(--c-glass-border)] px-1.5 py-0.5 text-[10px] text-on-surface-variant/70 sm:inline-block">
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {q.trim() === "" ? (
            <div className="px-3 py-4">
              <p className="px-2 text-xs font-semibold uppercase tracking-[0.15em] text-on-surface-variant/60">
                Trending
              </p>
              <ul className="mt-2 flex flex-col">
                {TRENDING.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => setQ(t)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-on-surface-variant transition-colors hover:bg-[var(--c-glass)] hover:text-on-surface"
                    >
                      <Flame className="h-4 w-4 text-primary" />
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : hits.length === 0 && !loading ? (
            <div className="px-5 py-10 text-center text-sm text-on-surface-variant/70">
              No products match{" "}
              <span className="text-on-surface">“{q}”</span>.
              <div className="mt-3">
                <button
                  type="button"
                  onClick={submitFreeText}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Search the full catalog
                </button>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col">
              {hits.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/products/${p.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--c-glass)]"
                  >
                    <span
                      aria-hidden
                      className="h-10 w-10 shrink-0 rounded-lg bg-[image:var(--grad-brand)] shadow-[0_0_18px_-4px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-on-surface">
                        {p.name}
                      </p>
                      <p className="truncate text-xs text-on-surface-variant/70">
                        {p.brand?.name}
                        {p.brand && p.category && " · "}
                        {p.category?.name}
                      </p>
                    </div>
                    <span className="font-display text-sm text-on-surface">
                      {formatCurrency(p.price)}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="mt-2 border-t border-[var(--c-glass-border)] pt-2">
                <button
                  type="button"
                  onClick={submitFreeText}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm text-primary hover:bg-[var(--c-glass)]"
                >
                  <span>See all results for “{q}”</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </li>
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SearchTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { setOpen } = useCommandPalette();
  return (
    <button type="button" onClick={() => setOpen(true)} className={className}>
      {children}
    </button>
  );
}
