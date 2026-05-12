"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Mail, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export function SignupForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | undefined>();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const onSubmit = (values: RegisterInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error ?? "Could not create your account.");
        return;
      }

      // Auto-login after register
      const signedIn = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (!signedIn || signedIn.error) {
        toast.success("Account created. Please sign in.");
        router.push("/login");
        return;
      }
      toast.success("Welcome to VoltStore.");
      window.location.assign("/");
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="First name"
          error={errors.firstName?.message}
          icon={<UserIcon className="h-4 w-4" />}
        >
          <Input
            autoComplete="given-name"
            placeholder="Ada"
            className="pl-11"
            {...register("firstName")}
          />
        </Field>
        <Field label="Last name" error={errors.lastName?.message} icon={null}>
          <Input
            autoComplete="family-name"
            placeholder="Lovelace"
            {...register("lastName")}
          />
        </Field>
      </div>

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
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
        Create account
      </Button>

      <p className="text-xs text-on-surface-variant/60 text-center">
        By signing up you agree to our{" "}
        <a href="/terms" className="underline hover:text-on-surface">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-on-surface">
          Privacy Policy
        </a>
        .
      </p>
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
        {icon ? (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-on-surface-variant/70">
            {icon}
          </span>
        ) : null}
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
