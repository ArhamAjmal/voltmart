import { z } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return Response.json(data, init);
}

export function created<T>(data: T) {
  return Response.json(data, { status: 201 });
}

export function badRequest(message: string, details?: unknown) {
  return Response.json({ error: message, details }, { status: 400 });
}

export function notFound(message = "Not found") {
  return Response.json({ error: message }, { status: 404 });
}

export function conflict(message: string) {
  return Response.json({ error: message }, { status: 409 });
}

export function serverError(message = "Internal server error") {
  return Response.json({ error: message }, { status: 500 });
}

/** Parse a JSON body against a Zod schema; throws a 400 Response on failure. */
export async function parseJson<T extends z.ZodType>(
  req: Request,
  schema: T
): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw badRequest("Invalid JSON body");
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw badRequest("Validation failed", result.error.issues);
  }
  return result.data;
}

/** Parse URL search params against a Zod schema; throws a 400 Response on failure. */
export function parseQuery<T extends z.ZodType>(
  req: Request,
  schema: T
): z.infer<T> {
  const url = new URL(req.url);
  const obj: Record<string, string> = {};
  url.searchParams.forEach((v, k) => {
    obj[k] = v;
  });
  const result = schema.safeParse(obj);
  if (!result.success) {
    throw badRequest("Invalid query parameters", result.error.issues);
  }
  return result.data;
}

/** Wrap a route handler so thrown Response objects are returned cleanly. */
export function route(handler: (req: Request, ctx: any) => Promise<Response>) {
  return async (req: Request, ctx: any): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof Response) return err;
      console.error("[route] unhandled error", err);
      return serverError();
    }
  };
}
