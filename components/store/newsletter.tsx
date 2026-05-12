"use client";

import { useState, useTransition } from "react";
import { Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error("Enter a valid email");
      return;
    }
    startTransition(async () => {
      // Persistence lands with Resend in Phase 4; for now optimistic ack.
      await new Promise((r) => setTimeout(r, 420));
      toast.success("You're on the list", {
        description: "We'll send the next flash drop straight to your inbox.",
      });
      setEmail("");
    });
  };

  return (
    <section className="relative">
      <div className="glass-strong rounded-[28px] p-8 sm:p-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--c-glass-border)] bg-[var(--c-glass)] px-3 py-1 text-xs text-on-surface-variant">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Members-only flash drops
        </span>
        <h3 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Join the <span className="text-gradient-brand">Volt</span> insiders
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm text-on-surface-variant/80">
          Early access to flagship launches, private flash sales, and the
          occasional handwritten note.
        </p>
        <form
          onSubmit={submit}
          className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute inset-y-0 left-4 my-auto h-4 w-4 text-on-surface-variant/70" />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="pl-11"
              required
            />
          </div>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Subscribing…" : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
}
