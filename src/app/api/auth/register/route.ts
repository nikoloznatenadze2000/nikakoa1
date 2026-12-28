import { createSession } from "@/server/auth/session";
import { route } from "@/server/http";
import { registerInput } from "@/server/services/accounts";
import { register } from "@/server/services/contact-codes";

export const POST = route({ access: "public", body: registerInput, limit: { max: 10, seconds: 3600 } }, async ({ body }) => {
  const { user, pending } = await register(body);
  if (pending) return pending;
  await createSession(user.id);
});
