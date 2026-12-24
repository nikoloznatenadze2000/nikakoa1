import { badRequest } from "@/server/errors";
import { route } from "@/server/http";
import { hear } from "@/server/services/hearing";

/** Thirty seconds of 16 kHz sound, the longest the speech service scores. */
const MAX_BYTES = 1024 * 1024;

export const POST = route({ access: "user", limit: { max: 30, seconds: 60 } }, async ({ req, user }) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const reference = form?.get("reference");
  if (!(file instanceof File) || file.size === 0) throw badRequest("ჩანაწერი ცარიელია");
  if (file.size > MAX_BYTES) throw badRequest("ჩანაწერი ძალიან გრძელია");
  return hear(user, file, { reference: typeof reference === "string" && reference ? reference.slice(0, 60) : undefined, georgian: form?.get("language") === "ka" });
});
