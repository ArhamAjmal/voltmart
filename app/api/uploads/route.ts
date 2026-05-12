import { requireAdmin } from "@/lib/auth-helpers";
import {
  cloudinaryConfigured,
  deleteCloudinaryAsset,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";
import { badRequest, ok, route, serverError } from "@/lib/api";

const ACCEPTED = new Set(["image/png", "image/jpeg", "image/webp", "image/avif"]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export const runtime = "nodejs";

/** Multipart upload: form field "file" (one or many). */
export const POST = route(async (req) => {
  await requireAdmin();
  if (!cloudinaryConfigured()) {
    return serverError(
      "Cloudinary env vars are missing (CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET)"
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return badRequest("Expected multipart/form-data");
  }

  const folder = (form.get("folder") as string | null) ?? undefined;
  const files = form.getAll("file").filter((f): f is File => f instanceof File);

  if (files.length === 0) return badRequest('Provide at least one "file"');

  for (const file of files) {
    if (!ACCEPTED.has(file.type)) {
      return badRequest(`Unsupported type: ${file.type || "unknown"}`);
    }
    if (file.size > MAX_BYTES) {
      return badRequest(`File "${file.name}" exceeds 8 MB`);
    }
  }

  const results = await Promise.all(
    files.map(async (file) => {
      const arrayBuffer = await file.arrayBuffer();
      return uploadBufferToCloudinary(Buffer.from(arrayBuffer), { folder });
    })
  );

  return ok({ uploads: results });
});

/** Delete by Cloudinary publicId: ?publicId=... */
export const DELETE = route(async (req) => {
  await requireAdmin();
  if (!cloudinaryConfigured()) return serverError("Cloudinary not configured");

  const url = new URL(req.url);
  const publicId = url.searchParams.get("publicId");
  if (!publicId) return badRequest('Missing "publicId" query parameter');

  await deleteCloudinaryAsset(publicId);
  return ok({ deleted: publicId });
});
