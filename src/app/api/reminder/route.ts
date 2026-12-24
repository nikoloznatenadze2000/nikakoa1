import { createHash } from "node:crypto";
import { z } from "zod";
import { localDay } from "@/lib/dates";
import { calendarFile, REMINDER_DAYS } from "@/lib/reminder";
import { env } from "@/server/env";
import { badRequest } from "@/server/errors";
import { route } from "@/server/http";

const input = z.object({ time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), days: z.string().transform((v) => v.split(",")).pipe(z.array(z.enum(REMINDER_DAYS)).min(1).max(7)) });

/** The calendar file of a daily reminder. Nothing is stored: the learner's own calendar does the reminding. */
export const GET = route({ access: "user", limit: { max: 30, seconds: 60 } }, async ({ req, user }) => {
  const parsed = input.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) throw badRequest("აირჩიე დრო და ერთი დღე მაინც");
  const from = localDay(user.profile.timezone).toISOString().slice(0, 10);
  // The file may be shared, so it carries a digest and not the account's id.
  const id = `${createHash("sha256").update(`reminder:${user.id}`).digest("hex").slice(0, 24)}@linguapro`;
  return new Response(calendarFile({ ...parsed.data, from }, env().APP_URL.replace(/\/$/, ""), id), {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="linguapro.ics"', "cache-control": "no-store" },
  });
});
