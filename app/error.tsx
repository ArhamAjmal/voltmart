"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[root error boundary]", error);
  }, [error]);

  return <ErrorCard reset={reset} digest={error.digest} backHref="/" />;
}
