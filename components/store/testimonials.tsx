import { Quote } from "lucide-react";
import { Card } from "@/components/ui/card";

const TESTIMONIALS = [
  {
    name: "Sasha M.",
    role: "Industrial designer",
    quote:
      "It feels less like an e-commerce site and more like a product launch. The cards alone made me want to pick up another set of buds.",
    rating: 5,
  },
  {
    name: "Ren K.",
    role: "Streamer · 480K followers",
    quote:
      "Bought the Arcane Rift on a Tuesday. By Thursday it was the centerpiece of my setup. Packaging deserves its own award.",
    rating: 5,
  },
  {
    name: "Maya L.",
    role: "Photographer",
    quote:
      "Browsing the Pulsar Sigma page literally felt cinematic. Hit checkout before I realized 30 minutes had passed.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section>
      <div className="mb-10 flex flex-col items-start gap-3">
        <span className="rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant">
          Loved by people who notice details
        </span>
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Customer reviews
        </h2>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <Card key={t.name} className="h-full">
            <Quote className="h-6 w-6 text-primary" />
            <p className="mt-4 text-sm leading-relaxed text-on-surface-variant/90">
              “{t.quote}”
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[image:var(--grad-brand)] font-display text-sm font-bold text-white">
                {t.name.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-on-surface-variant/70">{t.role}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
