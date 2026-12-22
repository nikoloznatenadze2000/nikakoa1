import { route } from "@/server/http";
import { addOwnWord, ownWordInput } from "@/server/services/vocabulary";

export const POST = route({ access: "user", body: ownWordInput, limit: { max: 60, seconds: 60 } }, async ({ user, body }) => addOwnWord(user, body));
