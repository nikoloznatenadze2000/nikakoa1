import { z } from "zod";
import { route } from "@/server/http";
import { removeOwnWord, setSaved } from "@/server/services/vocabulary";

export const PATCH = route({ access: "user", body: z.object({ isSaved: z.boolean() }) }, async ({ user, params, body }) =>
  setSaved(user.id, params.id!, body.isSaved),
);
export const DELETE = route({ access: "user" }, async ({ user, params }) => removeOwnWord(user.id, params.id!));
