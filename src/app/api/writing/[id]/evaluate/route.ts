import { route } from "@/server/http";
import { evaluateWriting } from "@/server/services/writing";

export const maxDuration = 120;
export const POST = route({ access: "user", limit: { max: 10, seconds: 60 } }, async ({ user, params }) => evaluateWriting(user, params.id!));
