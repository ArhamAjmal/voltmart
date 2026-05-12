import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";
import { conflict, created, parseJson, route } from "@/lib/api";

export const POST = route(async (req) => {
  const { firstName, lastName, email, password } = await parseJson(
    req,
    registerSchema
  );

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return conflict("An account with that email already exists");

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { firstName, lastName, email, password: hashedPassword },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      createdAt: true,
    },
  });

  return created({ user });
});
