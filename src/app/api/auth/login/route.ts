import { createSession } from "@/server/auth/session";
import { route } from "@/server/http";
import { log } from "@/server/log";
import { rateLimit } from "@/server/rate-limit";
import { authenticate, loginInput } from "@/server/services/accounts";

export const POST = route({ access: "public", body: loginInput, limit: { max: 30, seconds: 900 } }, async ({ body }) => {
  // A second limit per account, so one address cannot be attacked from many IPs.
  await rateLimit(`login:${body.email}`, 10, 900);
  const user = await authenticate(body);
  await createSession(user.id);
  log.info("auth.login", { userId: user.id });
});
