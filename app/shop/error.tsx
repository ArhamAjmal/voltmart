"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error("[shop]", error), [error]);
  return (
    <ErrorCard
      title="Couldn't load the showroom"
      description="We couldn't fetch products right now. This is usually a brief network hiccup — try again."
      reset={reset}
      digest={error.digest}
      backHref="/"
    />
  );
}
