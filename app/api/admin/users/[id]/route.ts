import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { badRequest, notFound, ok, parseJson, route } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  role: z.enum(["USER", "ADMIN"]).optional(),
  isBlocked: z.boolean().optional(),
});

export const PATCH = route(async (req, ctx: Ctx) => {
  const session = await requireAdmin();
  const { id } = await ctx.params;
  const data = await parseJson(req, updateSchema);

  if (id === session.user.id && (data.role === "USER" || data.isBlocked)) {
    return badRequest("You can't demote or block your own admin account");
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return notFound("User not found");

  const user = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      role: true,
      isBlocked: true,
    },
  });
  return ok({ user });
});
