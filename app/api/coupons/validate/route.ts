import { prisma } from "@/lib/prisma";
import { badRequest, ok, parseJson, route } from "@/lib/api";
import { couponValidateSchema } from "@/lib/validations/order";

export const POST = route(async (req) => {
  const { code, subtotal } = await parseJson(req, couponValidateSchema);

  const coupon = await prisma.promoCode.findUnique({ where: { code } });
  if (!coupon) return badRequest("Invalid coupon code");
  if (!coupon.isActive) return badRequest("This coupon is no longer active");
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return badRequest("This coupon has expired");
  }
  if (typeof coupon.maxUses === "number" && coupon.usedCount >= coupon.maxUses) {
    return badRequest("This coupon has reached its usage limit");
  }
  if (typeof coupon.minOrder === "number" && subtotal < coupon.minOrder) {
    return badRequest(
      `Add ${(coupon.minOrder - subtotal).toFixed(2)} more to use this coupon`
    );
  }

  const discount =
    coupon.type === "PERCENTAGE"
      ? Math.min(subtotal, +(subtotal * (coupon.value / 100)).toFixed(2))
      : Math.min(subtotal, coupon.value);

  return ok({
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discount,
  });
});
