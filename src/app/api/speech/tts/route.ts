import { z } from "zod";
import { route } from "@/server/http";
import { synthesize } from "@/server/services/speech";

const body = z.object({ text: z.string().trim().min(1).max(800), accent: z.enum(["US", "GB"]).default("US") });

export const POST = route({ access: "user", body, limit: { max: 40, seconds: 60 } }, async ({ body }) =>
  new Response(await synthesize(body.text, body.accent), { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=3600" } }),
);
