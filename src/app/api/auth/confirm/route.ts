import { createSession } from "@/server/auth/session";
import { route } from "@/server/http";
import { confirmCode, confirmInput } from "@/server/services/contact-codes";

export const POST = route({ access: "public", body: confirmInput, limit: { max: 30, seconds: 900 } }, async ({ user, body }) => {
  const newUserId = await confirmCode(user?.id, body);
  if (newUserId) await createSession(newUserId);
});
