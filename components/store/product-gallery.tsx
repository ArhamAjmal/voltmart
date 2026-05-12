"use client";

import { useState } from "react";
import { ProductThumb } from "./product-thumb";
import { cn } from "@/lib/utils";

interface GalleryImage {
  id: string;
  url: string;
  alt?: string | null;
}

export function ProductGallery({
  seed,
  images,
  name,
  badge,
}: {
  seed: string;
  images: GalleryImage[];
  name: string;
  badge?: string | null;
}) {
  const list = images.length ? images : [{ id: "placeholder", url: "", alt: name }];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const active = list[activeIdx];

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative overflow-hidden rounded-[28px]"
        onMouseMove={onMouseMove}
        onMouseLeave={() => setZoom(null)}
      >
        <ProductThumb
          src={active.url || undefined}
          alt={active.alt ?? name}
          seed={seed + activeIdx}
          badge={badge}
          priority
          className="aspect-[5/4] sm:aspect-[4/3]"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        {/* Zoom hot-spot ring */}
        {zoom && active.url && (
          <div
            aria-hidden
            className="pointer-events-none absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-[radial-gradient(circle,rgba(255,255,255,0.18),transparent_70%)] mix-blend-overlay transition-opacity"
            style={{ left: `${zoom.x}%`, top: `${zoom.y}%` }}
          />
        )}
      </div>

      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-[14px] border transition-all",
                i === activeIdx
                  ? "border-primary shadow-[0_0_0_2px_color-mix(in_srgb,var(--c-primary)_30%,transparent)]"
                  : "border-[var(--c-glass-border)] hover:border-[var(--c-glass-border-strong)]"
              )}
              aria-label={`Show image ${i + 1}`}
            >
              <ProductThumb
                src={img.url || undefined}
                alt={img.alt ?? name}
                seed={seed + i}
                className="aspect-square rounded-[14px] border-0"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
