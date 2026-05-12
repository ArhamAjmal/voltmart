"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm({
  callbackUrl,
  initialError,
}: {
  callbackUrl: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | undefined>(
    initialError ? "Could not sign you in. Please try again." : undefined
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const res = await signIn("credentials", {
        ...values,
        redirect: false,
      });
      if (!res || res.error) {
        setServerError("Invalid email or password.");
        return;
      }
      toast.success("Welcome back.");
      // Full reload so SessionProvider, server components, and any stale
      // client caches all read the new identity.
      window.location.assign(callbackUrl);
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Field
        label="Email"
        error={errors.email?.message}
        icon={<Mail className="h-4 w-4" />}
      >
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="pl-11"
          {...register("email")}
        />
      </Field>

      <Field
        label="Password"
        error={errors.password?.message}
        icon={<Lock className="h-4 w-4" />}
      >
        <Input
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          className="pl-11"
          {...register("password")}
        />
      </Field>

      {serverError && (
        <p className="text-sm text-error" role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Sign in
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  icon,
  children,
}: {
  label: string;
  error?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-on-surface-variant/70">
          {icon}
        </span>
        {children}
      </div>
      {error ? (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
