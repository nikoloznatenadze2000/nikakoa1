import { createSession } from "@/server/auth/session";
import { route } from "@/server/http";
import { log } from "@/server/log";
import { finishReset, finishResetInput } from "@/server/services/contact-codes";

export const POST = route({ access: "public", body: finishResetInput, limit: { max: 30, seconds: 900 } }, async ({ body }) => {
  const userId = await finishReset(body);
  await createSession(userId);
  log.info("auth.reset", { userId });
});
