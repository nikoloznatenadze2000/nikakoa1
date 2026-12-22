import { route } from "@/server/http";
import { changePassword, passwordInput } from "@/server/services/accounts";

export const POST = route({ access: "user", body: passwordInput, limit: { max: 10, seconds: 900 } }, async ({ user, body }) =>
  changePassword(user.id, user.sessionId, body),
);
