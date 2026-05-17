"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function ProductError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error("[product]", error), [error]);
  return (
    <ErrorCard
      title="Couldn't load this product"
      description="The page failed to render. Try again or browse the rest of the showroom."
      reset={reset}
      digest={error.digest}
      backHref="/shop"
    />
  );
}
