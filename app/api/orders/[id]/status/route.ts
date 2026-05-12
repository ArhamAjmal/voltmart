import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { notFound, ok, parseJson, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  status: z.enum([
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ]),
  notes: z.string().max(500).optional().nullable(),
});

export const PATCH = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const data = await parseJson(req, updateSchema);

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return notFound("Order not found");

  const order = await prisma.order.update({
    where: { id },
    data: {
      status: data.status,
      ...(typeof data.notes === "string" ? { notes: data.notes } : {}),
    },
  });
  return ok({ order });
});
