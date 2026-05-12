import Image from "next/image";
import { cn } from "@/lib/utils";

// Deterministic gradient palettes so each product gets a stable hero look
// even before any Cloudinary images have been uploaded.
const PALETTES = [
  ["#c026d3", "#6001d1", "#3cd7ff"],
  ["#6001d1", "#a400b7", "#fda9ff"],
  ["#007e99", "#3cd7ff", "#d2bbff"],
  ["#a400b7", "#fda9ff", "#3cd7ff"],
  ["#c028d7", "#8455ef", "#006577"],
  ["#9e00b5", "#6b38d4", "#3cd7ff"],
] as const;

function hashIndex(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h % PALETTES.length;
}

interface ProductThumbProps {
  src?: string | null;
  alt?: string;
  seed: string;
  className?: string;
  priority?: boolean;
  badge?: string | null;
  sizes?: string;
}

export function ProductThumb({
  src,
  alt = "",
  seed,
  className,
  priority,
  badge,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
}: ProductThumbProps) {
  const [a, b, c] = PALETTES[hashIndex(seed)];

  return (
    <div
      className={cn(
        "relative isolate aspect-[5/4] w-full overflow-hidden rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-surface-low)]",
        className
      )}
    >
      {/* Stylized gradient backdrop */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 90% at 20% 10%, ${a}55, transparent 60%),
                       radial-gradient(80% 70% at 80% 90%, ${b}55, transparent 60%),
                       linear-gradient(150deg, ${a}22 0%, ${b}33 40%, ${c}22 100%)`,
        }}
      />
      {/* Soft inner gloss */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_-10%,rgba(255,255,255,0.15),transparent_60%)]"
      />
      {/* Subtle grid */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-2xl font-bold uppercase tracking-[0.25em] text-white/70 mix-blend-overlay">
            {seed.slice(0, 2)}
          </span>
        </div>
      )}

      {badge && (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[rgba(8,8,16,0.65)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md border border-white/15">
          {badge}
        </span>
      )}
    </div>
  );
}
