import { route } from "@/server/http";
import { resetInput, startReset } from "@/server/services/contact-codes";

export const POST = route({ access: "public", body: resetInput, limit: { max: 10, seconds: 3600 } }, async ({ body }) => startReset(body));
