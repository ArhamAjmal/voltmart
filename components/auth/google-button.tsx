"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function GoogleButton({
  callbackUrl = "/",
  label = "Continue with Google",
}: {
  callbackUrl?: string;
  label?: string;
}) {
  return (
    <Button
      type="button"
      variant="glass"
      size="lg"
      className="w-full"
      onClick={() =>
        // Third arg = authorizationParams, forwarded to Google.
        // `prompt=consent select_account` forces BOTH the account chooser
        // AND the consent screen on every sign-in, so users can switch
        // Google identities cleanly. Without this, Google silently returns
        // the previously-consented account (`prompt=none`).
        signIn(
          "google",
          { callbackUrl },
          { prompt: "consent select_account" }
        )
      }
    >
      <GoogleGlyph />
      {label}
    </Button>
  );
}

function GoogleGlyph() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.3 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.5 1.1 7.5 2.8l5.7-5.7C33.8 6.4 29.2 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5c10.7 0 19.5-7.7 19.5-19.5 0-1.3-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 16 19 12.5 24 12.5c2.9 0 5.5 1.1 7.5 2.8l5.7-5.7C33.8 6.4 29.2 4.5 24 4.5c-7.4 0-13.8 4.1-17.7 10.2z"
      />
      <path
        fill="#4CAF50"
        d="M24 43.5c5.1 0 9.7-1.9 13.2-5l-6.1-5c-1.9 1.3-4.4 2-7.1 2-5.2 0-9.6-3.2-11.2-7.7l-6.5 5C9.9 39.4 16.4 43.5 24 43.5z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4-4 5.3l6.1 5C40.8 35.4 43.5 30.1 43.5 24c0-1.3-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}
