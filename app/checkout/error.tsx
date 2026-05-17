"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error("[checkout]", error), [error]);
  return (
    <ErrorCard
      title="Checkout couldn't complete"
      description="Don't worry — nothing was charged. Try again, or come back to your cart from the storefront."
      reset={reset}
      digest={error.digest}
      backHref="/shop"
    />
  );
}
