"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export interface UploadedImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

export function ImageUploader({
  images,
  onChange,
  onDeleteRemote,
  max = 8,
  folder = "voltstore/products",
}: {
  images: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
  /** Optional: called when removing an image that's already attached server-side */
  onDeleteRemote?: (image: UploadedImage) => Promise<void> | void;
  max?: number;
  folder?: string;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (images.length + files.length > max) {
      toast.error(`At most ${max} images allowed`);
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      Array.from(files).forEach((f) => form.append("file", f));
      form.append("folder", folder);

      const res = await fetch("/api/uploads", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      onChange([...images, ...data.uploads]);
      toast.success(`${data.uploads.length} image(s) uploaded`);
    } catch (err) {
      console.error(err);
      toast.error("Upload error");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (img: UploadedImage) => {
    if (onDeleteRemote) {
      try {
        await onDeleteRemote(img);
      } catch {
        toast.error("Could not remove image");
        return;
      }
    } else {
      // Stage-only: also free up Cloudinary asset
      await fetch(
        `/api/uploads?publicId=${encodeURIComponent(img.publicId)}`,
        { method: "DELETE" }
      ).catch(() => {});
    }
    onChange(images.filter((x) => x.publicId !== img.publicId));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((img) => (
          <div
            key={img.publicId}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-[var(--c-glass-border)] bg-[var(--c-surface-low)]"
          >
            <Image
              src={img.url}
              alt=""
              fill
              className="object-cover"
              sizes="200px"
            />
            <button
              type="button"
              aria-label="Remove"
              onClick={() => remove(img)}
              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[rgba(8,8,16,0.8)] text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 hover:bg-error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {images.length < max && (
          <label
            className={
              "flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--c-glass-border-strong)] bg-[var(--c-glass)] text-center text-on-surface-variant transition-all hover:border-primary hover:text-primary " +
              (uploading ? "pointer-events-none opacity-60" : "")
            }
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
            <span className="px-2 text-xs">
              {uploading ? "Uploading…" : "Upload images"}
            </span>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        )}
      </div>
      <p className="text-xs text-on-surface-variant/60">
        PNG / JPEG / WebP / AVIF up to 8 MB. {images.length}/{max} uploaded.
      </p>
      {!process.env.NEXT_PUBLIC_CLOUDINARY_OK && (
        <p className="text-[11px] text-on-surface-variant/50">
          Tip: needs <code>CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET</code> in{" "}
          <code>.env</code>.
        </p>
      )}
    </div>
  );
}
