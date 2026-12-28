import { route } from "@/server/http";
import { resendCode, resendInput } from "@/server/services/contact-codes";

export const POST = route({ access: "public", body: resendInput, limit: { max: 10, seconds: 3600 } }, async ({ body }) => resendCode(body));
