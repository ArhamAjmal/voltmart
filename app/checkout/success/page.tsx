import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, PackageCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Order confirmed",
};

interface PageProps {
  searchParams: Promise<{ orderNumber?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { orderNumber } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20">
      <div className="relative w-full max-w-xl">
        <div
          aria-hidden
          className="absolute inset-x-10 -top-10 h-40 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_50%,color-mix(in_srgb,var(--c-primary-container)_55%,transparent),transparent_70%)] blur-2xl"
        />
        <div className="relative glass-strong rounded-[28px] p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--grad-brand)] text-white shadow-[0_0_28px_-6px_color-mix(in_srgb,var(--c-primary-container)_60%,transparent)]">
            <PackageCheck className="h-7 w-7" />
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Order confirmed
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your gear is on its way.
          </h1>
          <p className="mt-3 text-sm text-on-surface-variant/80">
            We&apos;ve sent a confirmation to your email. Track this order any time from your dashboard.
          </p>

          {orderNumber && (
            <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-5 py-3 text-sm">
              <span className="text-on-surface-variant/70">Order number</span>
              <span className="font-display text-base font-semibold tracking-tight">
                {orderNumber}
              </span>
            </div>
          )}

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard/orders">
                View order details
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link href="/shop">
                <Mail className="h-4 w-4" />
                Keep shopping
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
}
