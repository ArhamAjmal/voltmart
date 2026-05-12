"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ImageUploader,
  type UploadedImage,
} from "@/components/admin/image-uploader";

interface ProductInitial {
  slug: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  stock: number;
  badge?: string | null;
  featured: boolean;
  isActive: boolean;
  tags: string[];
  specs: Record<string, unknown>;
  categoryId: string;
  brandId: string;
  images: { id: string; url: string; publicId: string; alt?: string | null }[];
}

interface ProductFormProps {
  mode: "create" | "edit";
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  initial: ProductInitial | null;
}

interface FormValues {
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  stock: number;
  badge?: string | null;
  categoryId: string;
  brandId: string;
  tagsRaw: string;
  specsRaw: string;
  isActive: boolean;
  featured: boolean;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ProductForm({ mode, categories, brands, initial }: ProductFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Image staging — for new product, images are staged on the client.
  // For edits, attached images live in DB and are removed via the dedicated endpoint.
  const [images, setImages] = useState<UploadedImage[]>(
    initial?.images.map((i) => ({ url: i.url, publicId: i.publicId })) ?? []
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: initial
      ? {
          name: initial.name,
          slug: initial.slug,
          description: initial.description,
          price: initial.price,
          comparePrice: initial.comparePrice ?? null,
          stock: initial.stock,
          badge: initial.badge ?? "",
          categoryId: initial.categoryId,
          brandId: initial.brandId,
          tagsRaw: initial.tags.join(", "),
          specsRaw: JSON.stringify(initial.specs, null, 2),
          isActive: initial.isActive,
          featured: initial.featured,
        }
      : {
          name: "",
          slug: "",
          description: "",
          price: 0,
          comparePrice: null,
          stock: 0,
          badge: "",
          categoryId: categories[0]?.id ?? "",
          brandId: brands[0]?.id ?? "",
          tagsRaw: "",
          specsRaw: "{}",
          isActive: true,
          featured: false,
        },
  });

  const nameValue = watch("name");
  const slugValue = watch("slug");

  const onSubmit = (values: FormValues) => {
    // Parse tags & specs
    const tags = values.tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    let specs: Record<string, unknown>;
    try {
      specs = JSON.parse(values.specsRaw || "{}");
    } catch {
      toast.error("Specs must be valid JSON");
      return;
    }

    const payload = {
      name: values.name,
      slug: values.slug,
      description: values.description,
      price: Number(values.price),
      comparePrice: values.comparePrice ? Number(values.comparePrice) : null,
      stock: Number(values.stock),
      badge: values.badge || null,
      categoryId: values.categoryId,
      brandId: values.brandId,
      tags,
      specs,
      isActive: values.isActive,
      featured: values.featured,
      // Only send images on create — edits manage them via dedicated endpoint
      ...(mode === "create"
        ? {
            images: images.map((i, idx) => ({
              url: i.url,
              publicId: i.publicId,
              isPrimary: idx === 0,
              order: idx,
            })),
          }
        : {}),
    };

    startTransition(async () => {
      try {
        const url =
          mode === "create"
            ? "/api/products"
            : `/api/products/${initial!.slug}`;
        const method = mode === "create" ? "POST" : "PATCH";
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

        const finalSlug = data.product?.slug ?? values.slug;

        // In edit mode, attach any newly uploaded images via the images endpoint
        if (mode === "edit") {
          const existingPublicIds = new Set(
            (initial?.images ?? []).map((i) => i.publicId)
          );
          const newImages = images.filter(
            (i) => !existingPublicIds.has(i.publicId)
          );
          if (newImages.length > 0) {
            const attachRes = await fetch(
              `/api/products/${finalSlug}/images`,
              {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  images: newImages.map((i) => ({
                    url: i.url,
                    publicId: i.publicId,
                  })),
                }),
              }
            );
            if (!attachRes.ok) {
              const d = await attachRes.json().catch(() => ({}));
              toast.error(d.error ?? "Saved product but image attach failed");
              return;
            }
          }
        }

        toast.success(mode === "create" ? "Product created" : "Product saved");
        router.push(`/admin/products/${finalSlug}`);
        router.refresh();
      } catch (e) {
        console.error(e);
        toast.error("Network error");
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-6 lg:grid-cols-[1.4fr_1fr]"
    >
      <div className="flex flex-col gap-6">
        <Card>
          <h2 className="font-display text-lg font-semibold">Basics</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Name" error={errors.name?.message}>
              <Input
                placeholder="Voltify Pulse X"
                {...register("name", {
                  required: "Required",
                  onChange: (e) => {
                    if (mode === "create" && (!slugValue || slugValue === slugify(nameValue))) {
                      setValue("slug", slugify(e.target.value));
                    }
                  },
                })}
              />
            </Field>
            <Field label="Slug" error={errors.slug?.message}>
              <Input
                placeholder="voltify-pulse-x"
                {...register("slug", { required: "Required" })}
              />
            </Field>
            <Field label="Description">
              <Textarea
                placeholder="Marketing copy…"
                rows={5}
                {...register("description", { required: true })}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Images</h2>
          <p className="mt-1 text-xs text-on-surface-variant/70">
            {mode === "create"
              ? "Upload up to 8 images — they'll be attached when you save."
              : "Add or remove images for this product."}
          </p>
          <div className="mt-4">
            <ImageUploader
              images={images}
              onChange={setImages}
              onDeleteRemote={
                mode === "edit"
                  ? async (img) => {
                      // Find the matching DB image id
                      const dbImage = initial?.images.find(
                        (i) => i.publicId === img.publicId
                      );
                      if (dbImage) {
                        const res = await fetch(
                          `/api/products/${initial!.slug}/images/${dbImage.id}`,
                          { method: "DELETE" }
                        );
                        if (!res.ok) throw new Error("Delete failed");
                      }
                    }
                  : undefined
              }
              max={8}
            />
            {mode === "edit" && (
              <p className="mt-2 text-[11px] text-on-surface-variant/60">
                Newly uploaded images aren&apos;t attached until you click{" "}
                <span className="font-semibold">Save</span>{" "}
                — they&apos;ll be added via the images API.
              </p>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Specs (JSON)</h2>
          <p className="mt-1 text-xs text-on-surface-variant/70">
            Key/value pairs that appear in the product detail Specifications tab.
          </p>
          <Textarea
            className="mt-4 font-mono text-xs"
            rows={8}
            placeholder='{"display": "6.7\" OLED 120Hz"}'
            {...register("specsRaw")}
          />
        </Card>
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <h2 className="font-display text-lg font-semibold">Pricing & stock</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Price (USD)">
              <Input
                type="number"
                step="0.01"
                {...register("price", { valueAsNumber: true, required: true, min: 0.01 })}
              />
            </Field>
            <Field label="Compare-at">
              <Input
                type="number"
                step="0.01"
                placeholder="(optional)"
                {...register("comparePrice", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Stock">
              <Input
                type="number"
                {...register("stock", { valueAsNumber: true, required: true, min: 0 })}
              />
            </Field>
            <Field label="Badge">
              <Input
                placeholder="New, Flagship…"
                {...register("badge")}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Taxonomy</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Category">
              <select
                {...register("categoryId", { required: true })}
                className="h-11 w-full rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-input-bg)] px-4 text-sm outline-none focus:border-primary"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[var(--c-surface)]">
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Brand">
              <select
                {...register("brandId", { required: true })}
                className="h-11 w-full rounded-[20px] border border-[var(--c-glass-border)] bg-[var(--c-input-bg)] px-4 text-sm outline-none focus:border-primary"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[var(--c-surface)]">
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tags (comma separated)">
              <Input
                placeholder="flagship, 5g, oled"
                {...register("tagsRaw")}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold">Visibility</h2>
          <div className="mt-4 flex flex-col gap-3">
            <Toggle label="Active (visible in storefront)" {...register("isActive")} />
            <Toggle label="Featured (appears in hero rails)" {...register("featured")} />
          </div>
        </Card>

        <div className="flex gap-2">
          <Button type="submit" disabled={pending} className="flex-1">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "create" ? "Create product" : "Save changes"}
          </Button>
          <Button
            type="button"
            variant="glass"
            onClick={() => router.push("/admin/products")}
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}

const Toggle = ({
  label,
  ...rest
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <label className="flex items-center gap-3 text-sm">
    <input
      type="checkbox"
      className="h-4 w-4 rounded border-[var(--c-glass-border)] accent-[var(--c-primary)]"
      {...rest}
    />
    {label}
  </label>
);
