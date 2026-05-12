import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Container } from "@/components/layout/container";
import { CheckoutClient } from "./checkout-client";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout — VoltStore.",
};

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/checkout");
  }

  const [user, addresses] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, firstName: true, lastName: true },
    }),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { id: "desc" }],
      take: 5,
    }),
  ]);

  return (
    <Container className="py-10 lg:py-16">
      <div className="mb-10 flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-on-surface-variant/60">
          Checkout
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Almost there.
        </h1>
        <p className="text-sm text-on-surface-variant/80">
          Shipping & payment · then your gear is in the queue.
        </p>
      </div>

      <CheckoutClient
        savedAddresses={addresses.map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          phone: a.phone,
          line1: a.line1,
          line2: a.line2,
          city: a.city,
          state: a.state,
          postalCode: a.postalCode,
          country: a.country,
          isDefault: a.isDefault,
        }))}
        defaultName={
          [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
          undefined
        }
      />
    </Container>
  );
}
