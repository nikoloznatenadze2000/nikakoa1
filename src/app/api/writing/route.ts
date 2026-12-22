import { route } from "@/server/http";
import { submitWriting, writingInput } from "@/server/services/writing";

export const POST = route({ access: "user", body: writingInput, limit: { max: 20, seconds: 60 } }, async ({ user, body }) => submitWriting(user, body));
