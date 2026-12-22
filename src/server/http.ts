import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser, type CurrentUser } from "./auth/session";
import { env } from "./env";
import { AppError } from "./errors";
import { log } from "./log";
import { rateLimit } from "./rate-limit";

type Access = "public" | "user" | "admin";
type Params = Record<string, string>;

interface Options<A extends Access, B extends z.ZodType> {
  access: A;
  body?: B;
  /** Requests allowed per window, per user (or per IP when signed out). */
  limit?: { max: number; seconds: number };
}

interface Context<A extends Access, B extends z.ZodType> {
  req: NextRequest;
  params: Params;
  body: z.infer<B>;
  user: A extends "public" ? CurrentUser | null : CurrentUser;
}

/** A caller can invent the front of X-Forwarded-For, so only the entries our own proxies appended count. */
export const clientIp = (req: NextRequest) => {
  const chain = req.headers.get("x-forwarded-for")?.split(",").map((v) => v.trim()) ?? [];
  return chain.at(-Math.min(env().TRUSTED_PROXIES, chain.length)) || "local";
};

function assertSameOrigin(req: NextRequest) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  // Browsers always send Origin on cross-site writes; its absence means a non-browser client.
  if (!origin) return;
  if (origin !== new URL(env().APP_URL).origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) {
    throw new AppError(403, "BAD_ORIGIN", "მოთხოვნა დაბლოკილია");
  }
}

function toResponse(error: unknown, req: NextRequest) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    const fields = Object.fromEntries(error.issues.map((i) => [i.path.join("."), i.message]));
    const message = error.issues[0]?.message ?? "მონაცემები არასწორია";
    return NextResponse.json({ error: { code: "INVALID", message, fields } }, { status: 400 });
  }
  log.error("api.unhandled", error, { method: req.method, path: req.nextUrl.pathname });
  return NextResponse.json({ error: { code: "INTERNAL", message: "რაღაც შეფერხდა. სცადე თავიდან." } }, { status: 500 });
}

/** Every API endpoint goes through here: origin, session, role, rate limit, validation, errors. */
export function route<A extends Access, B extends z.ZodType = z.ZodUndefined>(
  options: Options<A, B>,
  handler: (ctx: Context<A, B>) => Promise<unknown>,
) {
  return async (req: NextRequest, { params }: { params: Promise<Params> }): Promise<Response> => {
    try {
      assertSameOrigin(req);
      const user = await getCurrentUser();
      if (options.access !== "public" && !user) throw new AppError(401, "UNAUTHENTICATED", "გაიარე ავტორიზაცია");
      if (options.access === "admin" && user?.role !== "ADMIN") throw new AppError(403, "FORBIDDEN", "წვდომა არ გაქვს");
      if (options.limit) {
        const who = user?.id ?? clientIp(req);
        const path = req.nextUrl.pathname.replace(/\/c[a-z0-9]{20,}/g, "/:id");
        await rateLimit(`${req.method}:${path}:${who}`, options.limit.max, options.limit.seconds);
      }
      const body = options.body ? options.body.parse(await req.json().catch(() => undefined)) : undefined;
      const result = await handler({ req, params: await params, body, user } as Context<A, B>);
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      return toResponse(error, req);
    }
  };
}
