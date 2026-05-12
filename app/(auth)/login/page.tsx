import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { GoogleButton } from "@/components/auth/google-button";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your VoltStore account.",
};

interface PageProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: PageProps) {
  const { callbackUrl, error } = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-on-surface-variant/80">
          Sign in to continue your VoltStore experience.
        </p>
      </div>

      <GoogleButton callbackUrl={callbackUrl ?? "/"} label="Sign in with Google" />

      <div className="relative flex items-center text-xs text-on-surface-variant/60">
        <span className="flex-1 border-t border-[var(--c-glass-border)]" />
        <span className="px-3 uppercase tracking-[0.2em]">or</span>
        <span className="flex-1 border-t border-[var(--c-glass-border)]" />
      </div>

      <LoginForm callbackUrl={callbackUrl ?? "/"} initialError={error} />

      <p className="text-sm text-on-surface-variant/80">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-primary hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
