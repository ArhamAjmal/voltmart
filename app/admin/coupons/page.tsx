import { prisma } from "@/lib/prisma";
import { CouponsClient } from "./coupons-client";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.promoCode.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <CouponsClient
      initial={coupons.map((c) => ({
        id: c.id,
        code: c.code,
        type: c.type,
        value: c.value,
        minOrder: c.minOrder,
        maxUses: c.maxUses,
        usedCount: c.usedCount,
        isActive: c.isActive,
        expiresAt: c.expiresAt?.toISOString() ?? null,
      }))}
    />
  );
}
