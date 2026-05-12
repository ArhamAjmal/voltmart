import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/layout/container";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Container className="relative grid min-h-[calc(100dvh-5rem)] gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:py-20">
      {/* Left — brand panel */}
      <div className="hidden flex-col justify-between rounded-[28px] glass-strong p-10 lg:flex">
        <Logo />
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            A premium gadget marketplace
          </span>
          <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-tight">
            Designed like
            <br />
            <span className="text-gradient-brand">luxury hardware.</span>
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-on-surface-variant/80">
            Sign in to keep track of orders, save wishlists, and unlock
            members-only flash drops. Cinematic motion, glass surfaces, and a
            store that feels like the future.
          </p>
        </div>
        <div className="text-xs text-on-surface-variant/60">
          © {new Date().getFullYear()} VoltStore · Crafted for the next decade
          of consumer tech.
        </div>
      </div>

      {/* Right — form */}
      <div className="relative flex items-center">
        <div className="absolute inset-x-0 -top-10 mx-auto h-40 max-w-md rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_50%,color-mix(in_srgb,var(--c-primary-container)_45%,transparent),transparent_70%)] blur-2xl lg:hidden" />
        <div className="relative w-full">
          <div className="lg:hidden mb-8 flex items-center justify-between">
            <Logo />
            <Link
              href="/"
              className="text-xs text-on-surface-variant hover:text-on-surface"
            >
              ← Back to store
            </Link>
          </div>
          {children}
        </div>
      </div>
    </Container>
  );
}
