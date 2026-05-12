import { auth } from "@/lib/auth";

/** Returns the authenticated session or throws a 401-like Response. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

/** Returns the authenticated session if user is ADMIN, otherwise throws. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    throw Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    throw Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return session;
}

/** Convenience wrapper that converts a thrown Response into a returned one. */
export async function withAuth<T extends Response>(
  handler: () => Promise<T>
): Promise<Response> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("[withAuth] unexpected error", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
