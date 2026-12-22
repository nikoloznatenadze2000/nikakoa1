import { route } from "@/server/http";
import { reviewInput, reviewWord } from "@/server/services/vocabulary";

export const POST = route({ access: "user", body: reviewInput }, async ({ user, params, body }) => reviewWord(user, params.id!, body));
