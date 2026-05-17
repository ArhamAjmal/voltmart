"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global error]", error);
  }, [error]);

  // global-error.tsx replaces the root <html>/<body> on critical failures —
  // keep it self-contained with inline styles so even broken CSS can't hide it.
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#080810",
          color: "#e4e1ed",
          fontFamily:
            "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          style={{
            maxWidth: 480,
            padding: "40px 32px",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 24,
            background: "rgba(19,19,27,0.7)",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontFamily: "Space Grotesk, Inter, sans-serif",
            }}
          >
            VoltStore is recovering
          </h1>
          <p style={{ margin: "12px 0 24px", color: "rgba(228,225,237,0.7)" }}>
            Something broke at the very top of the tree. Reload the page to
            continue.
          </p>
          {error.digest && (
            <p
              style={{
                fontSize: 11,
                fontFamily: "ui-monospace, monospace",
                color: "rgba(228,225,237,0.5)",
                marginBottom: 16,
              }}
            >
              ref · {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            style={{
              background: "linear-gradient(120deg,#c026d3 0%,#6001d1 100%)",
              color: "white",
              border: 0,
              borderRadius: 9999,
              padding: "12px 24px",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
