"use client";

import { AlertOctagon, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

interface ErrorCardProps {
  title?: string;
  description?: string;
  digest?: string;
  reset: () => void;
  backHref?: string;
}

/**
 * Friendly error display used by every error.tsx boundary in the app.
 * Hides technical error text from end-users while preserving the digest
 * for support handoff.
 */
export function ErrorCard({
  title = "Something didn't go to plan",
  description = "We hit an unexpected snag. Try again — if it keeps happening, our team has been notified.",
  digest,
  reset,
  backHref,
}: ErrorCardProps) {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-20">
      <div className="relative w-full max-w-lg">
        <div
          aria-hidden
          className="absolute inset-x-10 -top-10 h-40 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_50%,color-mix(in_srgb,var(--c-error)_30%,transparent),transparent_70%)] blur-2xl"
        />
        <div className="relative rounded-[28px] glass-strong p-10 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--c-error)_18%,transparent)] text-error">
            <AlertOctagon className="h-6 w-6" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-3 text-sm text-on-surface-variant/85">{description}</p>

          {digest && (
            <p className="mt-4 inline-block rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 font-mono text-[10px] text-on-surface-variant/70">
              ref · {digest}
            </p>
          )}

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button onClick={reset} size="lg">
              <RefreshCw className="h-4 w-4" />
              Try again
            </Button>
            {backHref && (
              <Button asChild variant="glass" size="lg">
                <a href={backHref}>
                  <ArrowLeft className="h-4 w-4" />
                  Back to safety
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}
