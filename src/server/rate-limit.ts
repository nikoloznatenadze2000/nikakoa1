import { db } from "./db";
import { AppError } from "./errors";

/** Longer than any window. Keys can hold an IP address, so old ones are not kept. */
const KEEP_MS = 2 * 86_400_000;

/** Fixed-window limiter kept in Postgres so it holds across server instances. */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const cutoff = new Date(Date.now() - windowSeconds * 1000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "windowStart") VALUES (${key}, 1, NOW() AT TIME ZONE 'UTC')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowStart" < ${cutoff} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimit"."windowStart" < ${cutoff} THEN NOW() AT TIME ZONE 'UTC' ELSE "RateLimit"."windowStart" END
    RETURNING "count"`;
  if (rows[0]?.count === 1) await db.rateLimit.deleteMany({ where: { windowStart: { lt: new Date(Date.now() - KEEP_MS) } } });
  if ((rows[0]?.count ?? 0) > limit) {
    throw new AppError(429, "RATE_LIMITED", "ძალიან ბევრი მცდელობა. სცადე ცოტა ხანში.");
  }
}
