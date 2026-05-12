import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { badRequest, created, notFound, parseJson, route } from "@/lib/api";

type Ctx = { params: Promise<{ slug: string }> };

const attachSchema = z.object({
  images: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().min(1),
        alt: z.string().max(200).optional().nullable(),
      })
    )
    .min(1)
    .max(12),
});

export const POST = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { slug } = await ctx.params;
  const data = await parseJson(req, attachSchema);

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { select: { id: true } } },
  });
  if (!product) return notFound("Product not found");
  if (product.images.length + data.images.length > 12) {
    return badRequest("Product can have at most 12 images");
  }

  const startOrder = product.images.length;
  const created = await prisma.$transaction(
    data.images.map((img, i) =>
      prisma.productImage.create({
        data: {
          ...img,
          productId: product.id,
          order: startOrder + i,
          isPrimary: product.images.length === 0 && i === 0,
        },
      })
    )
  );

  return Response.json({ images: created }, { status: 201 });
});
