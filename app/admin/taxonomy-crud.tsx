"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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

export interface TaxItem {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  productCount: number;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function TaxonomyCrud({
  kind,
  heading,
  sub,
  initial,
}: {
  kind: "category" | "brand";
  heading: string;
  sub: string;
  initial: TaxItem[];
}) {
  const [items, setItems] = useState<TaxItem[]>(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TaxItem | null>(null);
  const [pending, startTransition] = useTransition();

  const [form, setForm] = useState({ name: "", slug: "", icon: "" });

  const collectionUrl = kind === "category" ? "/api/categories" : "/api/brands";
  const itemUrl = (slug: string) =>
    kind === "category" ? `/api/categories/${slug}` : `/api/brands/${slug}`;

  const startCreate = () => {
    setEditing(null);
    setForm({ name: "", slug: "", icon: "" });
    setOpen(true);
  };

  const startEdit = (item: TaxItem) => {
    setEditing(item);
    setForm({ name: item.name, slug: item.slug, icon: item.icon ?? "" });
    setOpen(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      ...(kind === "category"
        ? { icon: form.icon || null }
        : { logo: form.icon || null }),
    };

    startTransition(async () => {
      const url = editing ? itemUrl(editing.slug) : collectionUrl;
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Save failed");
        return;
      }
      const next = data.category ?? data.brand;
      const normalized: TaxItem = {
        id: next.id,
        name: next.name,
        slug: next.slug,
        icon: next.icon ?? next.logo ?? null,
        productCount: editing?.productCount ?? 0,
      };
      setItems((all) =>
        editing
          ? all.map((x) => (x.id === editing.id ? normalized : x))
          : [...all, normalized]
      );
      toast.success(editing ? `${heading.slice(0, -1)} updated` : `${heading.slice(0, -1)} created`);
      setOpen(false);
    });
  };

  const remove = (item: TaxItem) => {
    if (item.productCount > 0) {
      toast.error(
        `${item.name} still has ${item.productCount} product${
          item.productCount === 1 ? "" : "s"
        } — reassign them first.`
      );
      return;
    }
    if (!confirm(`Delete "${item.name}"?`)) return;
    startTransition(async () => {
      const res = await fetch(itemUrl(item.slug), { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error ?? "Delete failed");
        return;
      }
      setItems((all) => all.filter((x) => x.id !== item.id));
      toast.success(`${item.name} deleted`);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold">{heading}</h2>
          <p className="text-sm text-on-surface-variant/80">{sub}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4" />
              New {kind}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editing ? `Edit ${editing.name}` : `New ${kind}`}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={save} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm((f) => ({
                      ...f,
                      name: v,
                      slug:
                        f.slug && f.slug !== slugify(f.name) ? f.slug : slugify(v),
                    }));
                  }}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, slug: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>{kind === "category" ? "Icon (lucide name)" : "Logo URL"}</Label>
                <Input
                  value={form.icon}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, icon: e.target.value }))
                  }
                  placeholder={
                    kind === "category" ? "smartphone, laptop, …" : "https://…"
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="glass" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Save" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Card>

      {items.length === 0 ? (
        <Card>
          <p className="text-sm text-on-surface-variant/80">
            No {kind}s yet — create your first one.
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-glass)] p-4 backdrop-blur-xl"
            >
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold truncate">
                  {item.name}
                </p>
                <p className="truncate text-xs text-on-surface-variant/70">
                  {item.slug}
                </p>
                <Badge className="mt-1.5">
                  {item.productCount} product{item.productCount === 1 ? "" : "s"}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Edit"
                  onClick={() => startEdit(item)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-on-surface"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete"
                  onClick={() => remove(item)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-[var(--c-glass)] hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
