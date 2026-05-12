import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import {
  badRequest,
  conflict,
  created,
  ok,
  parseJson,
  route,
} from "@/lib/api";
import { createOrderSchema } from "@/lib/validations/order";
import {
  FROM_ADDRESS,
  emailConfigured,
  resend,
} from "@/lib/email/resend";
import {
  orderConfirmationHtml,
  orderConfirmationSubject,
} from "@/lib/email/templates/order-confirmation";

const FREE_SHIPPING_THRESHOLD = 99;
const FLAT_SHIPPING = 9;

function genOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VS-${ts}-${rand}`;
}

export const GET = route(async () => {
  const session = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      items: { include: { product: { select: { name: true, slug: true } } } },
      address: true,
    },
  });
  return ok({ orders });
});

export const POST = route(async (req) => {
  const session = await requireUser();
  const data = await parseJson(req, createOrderSchema);

  // 1. Look up every product server-side, verify stock, recompute prices.
  const productIds = [...new Set(data.items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    select: { id: true, name: true, price: true, stock: true },
  });

  if (products.length !== productIds.length) {
    return badRequest("One or more products in your cart are unavailable");
  }
  const productById = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  const orderItemsData = data.items.map((line) => {
    const p = productById.get(line.productId)!;
    if (line.quantity > p.stock) {
      throw conflict(`Only ${p.stock} of "${p.name}" available`);
    }
    subtotal += p.price * line.quantity;
    return {
      productId: p.id,
      quantity: line.quantity,
      price: p.price,
      variant: line.variant ?? undefined,
    };
  });

  // 2. Coupon
  let discount = 0;
  let appliedCoupon: { id: string; code: string } | null = null;
  if (data.couponCode) {
    const coupon = await prisma.promoCode.findUnique({
      where: { code: data.couponCode },
    });
    if (
      coupon &&
      coupon.isActive &&
      (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
      (typeof coupon.maxUses !== "number" || coupon.usedCount < coupon.maxUses) &&
      (typeof coupon.minOrder !== "number" || subtotal >= coupon.minOrder)
    ) {
      discount =
        coupon.type === "PERCENTAGE"
          ? +(subtotal * (coupon.value / 100)).toFixed(2)
          : Math.min(subtotal, coupon.value);
      appliedCoupon = { id: coupon.id, code: coupon.code };
    } else {
      return badRequest("Coupon is no longer valid");
    }
  }

  // 3. Shipping
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const total = Math.max(0, subtotal - discount + shipping);

  // 4. Address — find existing match by line1+postal, or create
  const existingAddress = await prisma.address.findFirst({
    where: {
      userId: session.user.id,
      line1: data.address.line1,
      postalCode: data.address.postalCode,
    },
  });
  const address =
    existingAddress ??
    (await prisma.address.create({
      data: {
        ...data.address,
        userId: session.user.id,
        isDefault: Boolean(data.saveAddress),
      },
    }));

  // 5. Create order + decrement stock + bump coupon use (transaction)
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: genOrderNumber(),
        status: "PENDING",
        total,
        subtotal,
        shipping,
        discount,
        paymentMethod: "COD",
        notes: data.notes ?? undefined,
        userId: session.user.id,
        addressId: address.id,
        items: { create: orderItemsData },
      },
      include: {
        items: { include: { product: { select: { name: true } } } },
        address: true,
        user: { select: { email: true, firstName: true, lastName: true } },
      },
    });

    // Decrement stock (no negative — guarded above)
    await Promise.all(
      orderItemsData.map((line) =>
        tx.product.update({
          where: { id: line.productId },
          data: { stock: { decrement: line.quantity } },
        })
      )
    );

    if (appliedCoupon) {
      await tx.promoCode.update({
        where: { id: appliedCoupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    return created;
  });

  // 6. Send confirmation email (best effort, non-blocking failure)
  if (emailConfigured() && resend && order.user.email) {
    try {
      const eta = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      const etaLabel = eta.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
      await resend.emails.send({
        from: FROM_ADDRESS,
        to: order.user.email,
        subject: orderConfirmationSubject(order.orderNumber),
        html: orderConfirmationHtml({
          orderNumber: order.orderNumber,
          customerName:
            order.user.firstName ?? order.user.email.split("@")[0],
          items: order.items.map((i) => ({
            name: i.product.name,
            variant: i.variant,
            quantity: i.quantity,
            unitPrice: i.price,
          })),
          subtotal: order.subtotal,
          shipping: order.shipping,
          discount: order.discount,
          total: order.total,
          address: order.address,
          estimatedDelivery: etaLabel,
        }),
      });
    } catch (err) {
      console.error("[orders] failed to send confirmation email", err);
    }
  }

  return created({
    order: {
      id: order.id,
      orderNumber: order.orderNumber,
      total: order.total,
    },
  });
});
