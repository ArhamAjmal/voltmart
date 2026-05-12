import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { notFound, ok, route } from "@/lib/api";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";

type Ctx = { params: Promise<{ slug: string; imageId: string }> };

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const { slug, imageId } = await ctx.params;

  const image = await prisma.productImage.findFirst({
    where: { id: imageId, product: { slug } },
  });
  if (!image) return notFound("Image not found");

  await prisma.productImage.delete({ where: { id: imageId } });
  // Best-effort Cloudinary cleanup
  await deleteCloudinaryAsset(image.publicId).catch(() => {});

  return ok({ deleted: imageId });
});
