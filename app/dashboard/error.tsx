"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error("[dashboard]", error), [error]);
  return (
    <ErrorCard
      title="Your dashboard hit a snag"
      description="We couldn't load your account view. Your orders and data are safe."
      reset={reset}
      digest={error.digest}
      backHref="/"
    />
  );
}
