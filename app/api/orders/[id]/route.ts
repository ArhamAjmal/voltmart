import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { notFound, ok, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req, ctx: Ctx) => {
  const session = await requireUser();
  const { id } = await ctx.params;

  const order = await prisma.order.findFirst({
    where: {
      id,
      OR: [
        { userId: session.user.id },
        // Admins can see any order
        ...(session.user.role === "ADMIN" ? [{}] : []),
      ],
    },
    include: {
      items: {
        include: {
          product: {
            select: { name: true, slug: true, images: { take: 1 } },
          },
        },
      },
      address: true,
    },
  });

  if (!order) return notFound("Order not found");
  return ok({ order });
});
