import { z } from "zod";
import { route } from "@/server/http";
import { log } from "@/server/log";

const problem = z.object({ stage: z.enum(["connect", "talk"]), reason: z.string().max(200) });

/** The video call runs in the browser, so without this note its failures would be invisible to us. */
export const POST = route({ access: "user", body: problem, limit: { max: 6, seconds: 60 } }, async ({ body }) => {
  log.warn("face.browser", body);
  return { ok: true };
});
