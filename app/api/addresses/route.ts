import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { created, ok, parseJson, route } from "@/lib/api";
import { addressSchema } from "@/lib/validations/order";

export const GET = route(async () => {
  const session = await requireUser();
  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { id: "desc" }],
  });
  return ok({ addresses });
});

export const POST = route(async (req) => {
  const session = await requireUser();
  const data = await parseJson(req, addressSchema);

  const address = await prisma.$transaction(async (tx) => {
    const isFirst =
      (await tx.address.count({ where: { userId: session.user.id } })) === 0;
    return tx.address.create({
      data: {
        ...data,
        userId: session.user.id,
        isDefault: isFirst,
      },
    });
  });
  return created({ address });
});
