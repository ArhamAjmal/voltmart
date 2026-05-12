import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { conflict, created, ok, parseJson, route } from "@/lib/api";
import { couponCreateSchema } from "@/lib/validations/coupon";

export const GET = route(async () => {
  await requireAdmin();
  const coupons = await prisma.promoCode.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok({ coupons });
});

export const POST = route(async (req) => {
  await requireAdmin();
  const data = await parseJson(req, couponCreateSchema);

  const dupe = await prisma.promoCode.findUnique({
    where: { code: data.code },
  });
  if (dupe) return conflict("A coupon with that code already exists");

  const coupon = await prisma.promoCode.create({ data });
  return created({ coupon });
});
