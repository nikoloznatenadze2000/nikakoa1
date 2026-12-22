import { route } from "@/server/http";
import { startInput, startSession } from "@/server/services/learning";

export const POST = route({ access: "user", body: startInput, limit: { max: 60, seconds: 60 } }, async ({ user, body }) => startSession(user, body));
