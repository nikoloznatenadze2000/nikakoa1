import { route } from "@/server/http";
import { callbackInput, handleCallback } from "@/server/services/payments";

/** The bank calls this when an order is paid, refused or refunded. An error answer means that we could not check it yet. */
export const POST = route({ access: "public", body: callbackInput, limit: { max: 300, seconds: 60 } }, async ({ body }) => handleCallback(body));
