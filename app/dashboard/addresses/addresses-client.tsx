"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Star, Trash2, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { addressSchema, type AddressInput } from "@/lib/validations/order";

interface Address extends AddressInput {
  id: string;
  isDefault: boolean;
}

export function AddressesClient({ initial }: { initial: Address[] }) {
  const [addresses, setAddresses] = useState<Address[]>(initial);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: "United States" },
  });

  const addAddress = (values: AddressInput) => {
    startTransition(async () => {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not save address");
        return;
      }
      setAddresses((a) => [...a, data.address]);
      toast.success("Address saved");
      setOpen(false);
      reset({ country: "United States" });
    });
  };

  const remove = (id: string) => {
    startTransition(async () => {
      const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Could not delete address");
        return;
      }
      setAddresses((a) => a.filter((x) => x.id !== id));
      toast.success("Address removed");
    });
  };

  const makeDefault = (id: string) => {
    startTransition(async () => {
      const res = await fetch(`/api/addresses/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!res.ok) {
        toast.error("Could not update");
        return;
      }
      setAddresses((all) =>
        all.map((a) => ({ ...a, isDefault: a.id === id }))
      );
      toast.success("Default address updated");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between">
        <p className="text-sm text-on-surface-variant/80">
          {addresses.length} address{addresses.length === 1 ? "" : "es"}
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4" />
              New address
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New shipping address</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={handleSubmit(addAddress)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <Field label="Label" error={errors.label?.message}>
                <Input placeholder="Home, Office…" {...register("label")} />
              </Field>
              <Field label="Phone" error={errors.phone?.message}>
                <Input {...register("phone")} />
              </Field>
              <Field
                label="Full name"
                error={errors.fullName?.message}
                className="sm:col-span-2"
              >
                <Input {...register("fullName")} />
              </Field>
              <Field
                label="Address line 1"
                error={errors.line1?.message}
                className="sm:col-span-2"
              >
                <Input {...register("line1")} />
              </Field>
              <Field
                label="Address line 2"
                error={errors.line2?.message}
                className="sm:col-span-2"
              >
                <Input {...register("line2")} />
              </Field>
              <Field label="City" error={errors.city?.message}>
                <Input {...register("city")} />
              </Field>
              <Field label="State" error={errors.state?.message}>
                <Input {...register("state")} />
              </Field>
              <Field label="Postal code" error={errors.postalCode?.message}>
                <Input {...register("postalCode")} />
              </Field>
              <Field label="Country" error={errors.country?.message}>
                <Input {...register("country")} />
              </Field>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="glass" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save address
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {addresses.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <MapPin className="h-8 w-8 text-primary" />
            <p className="text-sm text-on-surface-variant/80">
              No addresses saved yet.
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              Add your first address
            </Button>
          </div>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-3 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{a.fullName}</p>
                    {a.isDefault && <Badge variant="primary">Default</Badge>}
                  </div>
                  {a.label && (
                    <p className="text-xs text-on-surface-variant/70">{a.label}</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => remove(a.id)}
                  className="rounded-full p-1.5 text-on-surface-variant/70 hover:bg-[var(--c-glass)] hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-sm leading-relaxed text-on-surface-variant/85">
                <p>{a.line1}</p>
                {a.line2 && <p>{a.line2}</p>}
                <p>
                  {a.city}, {a.state} {a.postalCode}
                </p>
                <p>{a.country}</p>
                <p className="mt-1">{a.phone}</p>
              </div>
              {!a.isDefault && (
                <Button size="sm" variant="glass" onClick={() => makeDefault(a.id)}>
                  <Star className="h-3.5 w-3.5" />
                  Make default
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={"flex flex-col gap-2 " + (className ?? "")}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
