"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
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

interface Coupon {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrder: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
}

export function CouponsClient({ initial }: { initial: Coupon[] }) {
  const [coupons, setCoupons] = useState<Coupon[]>(initial);
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    code: "",
    type: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    value: 10,
    minOrder: "",
    maxUses: "",
    expiresAt: "",
  });

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        minOrder: form.minOrder ? Number(form.minOrder) : null,
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        isActive: true,
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : null,
      };
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not create coupon");
        return;
      }
      setCoupons((c) => [data.coupon, ...c]);
      toast.success(`Coupon ${data.coupon.code} created`);
      setOpen(false);
      setForm({
        code: "",
        type: "PERCENTAGE",
        value: 10,
        minOrder: "",
        maxUses: "",
        expiresAt: "",
      });
    });
  };

  const toggleActive = (c: Coupon) => {
    startTransition(async () => {
      const res = await fetch(`/api/coupons/${c.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      if (!res.ok) {
        toast.error("Update failed");
        return;
      }
      setCoupons((all) =>
        all.map((x) => (x.id === c.id ? { ...x, isActive: !c.isActive } : x))
      );
    });
  };

  const remove = (id: string) => {
    if (!confirm("Delete this coupon?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Delete failed");
        return;
      }
      setCoupons((c) => c.filter((x) => x.id !== id));
      toast.success("Coupon deleted");
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" />
              New coupon
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create coupon</DialogTitle>
            </DialogHeader>
            <form onSubmit={create} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="WELCOME10"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Type</Label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        type: e.target.value as "PERCENTAGE" | "FIXED",
                      }))
                    }
                    className="h-11 rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-input-bg)] px-4 text-sm outline-none focus:border-primary"
                  >
                    <option value="PERCENTAGE" className="bg-[var(--c-surface)]">
                      Percentage
                    </option>
                    <option value="FIXED" className="bg-[var(--c-surface)]">
                      Fixed amount
                    </option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Value</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.value}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, value: Number(e.target.value) }))
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label>Min order ($)</Label>
                  <Input
                    type="number"
                    value={form.minOrder}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, minOrder: e.target.value }))
                    }
                    placeholder="optional"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Max uses</Label>
                  <Input
                    type="number"
                    value={form.maxUses}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, maxUses: e.target.value }))
                    }
                    placeholder="unlimited"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Expires at</Label>
                <Input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, expiresAt: e.target.value }))
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="glass" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {coupons.length === 0 ? (
        <Card>
          <p className="text-sm text-on-surface-variant/80">
            No coupons yet. Create your first promo code.
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {coupons.map((c) => (
            <li
              key={c.id}
              className="flex flex-col gap-3 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-5 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-base font-bold tracking-wider">
                      {c.code}
                    </p>
                    {c.isActive ? (
                      <Badge variant="tertiary">Active</Badge>
                    ) : (
                      <Badge variant="default">Inactive</Badge>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant/70">
                    {c.type === "PERCENTAGE"
                      ? `${c.value}% off`
                      : `$${c.value} off`}
                    {c.minOrder ? ` · min $${c.minOrder}` : ""}
                    {c.maxUses
                      ? ` · ${c.usedCount}/${c.maxUses} used`
                      : ` · ${c.usedCount} uses`}
                  </p>
                  {c.expiresAt && (
                    <p className="text-[11px] text-on-surface-variant/60">
                      Expires{" "}
                      {new Date(c.expiresAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Delete"
                  onClick={() => remove(c.id)}
                  className="rounded-full p-1.5 text-on-surface-variant/70 hover:bg-[var(--c-glass)] hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Button variant="glass" size="sm" onClick={() => toggleActive(c)}>
                {c.isActive ? "Deactivate" : "Activate"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
