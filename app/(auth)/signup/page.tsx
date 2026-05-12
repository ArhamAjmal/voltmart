import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./signup-form";
import { GoogleButton } from "@/components/auth/google-button";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your VoltStore account.",
};

export default function SignupPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-on-surface-variant/80">
          A few seconds is all it takes — premium gadgets, on tap.
        </p>
      </div>

      <GoogleButton callbackUrl="/" label="Sign up with Google" />

      <div className="relative flex items-center text-xs text-on-surface-variant/60">
        <span className="flex-1 border-t border-[var(--c-glass-border)]" />
        <span className="px-3 uppercase tracking-[0.2em]">or</span>
        <span className="flex-1 border-t border-[var(--c-glass-border)]" />
      </div>

      <SignupForm />

      <p className="text-sm text-on-surface-variant/80">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
