import { route } from "@/server/http";
import { reportInput, reportReply } from "@/server/services/speaking";

export const POST = route({ access: "user", body: reportInput, limit: { max: 20, seconds: 3600 } }, async ({ user, params, body }) => reportReply(user, params.id!, body));
