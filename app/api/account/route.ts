import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth-helpers";
import { ok, parseJson, route } from "@/lib/api";
import { profileUpdateSchema } from "@/lib/validations/account";

export const GET = route(async () => {
  const session = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      name: true,
      image: true,
      role: true,
      createdAt: true,
    },
  });
  return ok({ user });
});

export const PATCH = route(async (req) => {
  const session = await requireUser();
  const data = await parseJson(req, profileUpdateSchema);

  const display =
    [data.firstName, data.lastName].filter(Boolean).join(" ") || undefined;

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...data,
      name: display,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      name: true,
      image: true,
    },
  });
  return ok({ user });
});
