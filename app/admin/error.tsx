"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/errors/error-card";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error("[admin]", error), [error]);
  return (
    <ErrorCard
      title="Admin view failed to load"
      description="One of the admin queries failed. Try again — if it persists, check the server logs."
      reset={reset}
      digest={error.digest}
      backHref="/admin"
    />
  );
}
