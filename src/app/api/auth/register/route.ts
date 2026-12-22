import { createSession } from "@/server/auth/session";
import { route } from "@/server/http";
import { registerInput, registerUser } from "@/server/services/accounts";

export const POST = route({ access: "public", body: registerInput, limit: { max: 10, seconds: 3600 } }, async ({ body }) => {
  const user = await registerUser(body);
  await createSession(user.id);
});
