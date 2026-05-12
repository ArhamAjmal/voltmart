import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { notFound, ok, parseJson, route } from "@/lib/api";
import { couponUpdateSchema } from "@/lib/validations/coupon";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route(async (req, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const data = await parseJson(req, couponUpdateSchema);
  const existing = await prisma.promoCode.findUnique({ where: { id } });
  if (!existing) return notFound("Coupon not found");
  const coupon = await prisma.promoCode.update({ where: { id }, data });
  return ok({ coupon });
});

export const DELETE = route(async (_req, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  await prisma.promoCode.delete({ where: { id } });
  return ok({ deleted: id });
});
