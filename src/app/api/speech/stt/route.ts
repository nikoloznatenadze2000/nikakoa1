import { badRequest } from "@/server/errors";
import { route } from "@/server/http";
import { transcribe } from "@/server/services/speech";

const MAX_BYTES = 10 * 1024 * 1024;

export const POST = route({ access: "user", limit: { max: 30, seconds: 60 } }, async ({ req }) => {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size === 0) throw badRequest("ჩანაწერი ცარიელია");
  if (file.size > MAX_BYTES) throw badRequest("ჩანაწერი ძალიან დიდია");
  return { text: await transcribe(file) };
});
