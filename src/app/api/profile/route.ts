import { db } from "@/server/db";
import { route } from "@/server/http";
import { profileInput } from "@/server/services/accounts";

export const PATCH = route({ access: "user", body: profileInput }, async ({ user, body }) => {
  await db.userProfile.update({ where: { userId: user.id }, data: body });
});
