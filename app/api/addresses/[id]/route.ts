import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { notFound, ok, parseJson, route } from "@/lib/api";
import { addressSchema } from "@/lib/validations/order";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = addressSchema
  .partial()
  .extend({ isDefault: z.boolean().optional() });

export const PATCH = route(async (req, ctx: Ctx) => {
  const session = await requireUser();
  const { id } = await ctx.params;
  const body = await parseJson(req, updateSchema);

  const existing = await prisma.address.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return notFound("Address not found");

  const { isDefault, ...rest } = body;

  const updated = await prisma.$transaction(async (tx) => {
    if (isDefault === true) {
      await tx.address.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false },
      });
    }
    return tx.address.update({
      where: { id },
      data: {
        ...rest,
        ...(typeof isDefault === "boolean" ? { isDefault } : {}),
      },
    });
  });

  return ok({ address: updated });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  const session = await requireUser();
  const { id } = await ctx.params;
  const existing = await prisma.address.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) return notFound("Address not found");
  await prisma.address.delete({ where: { id } });
  return ok({ deleted: id });
});
