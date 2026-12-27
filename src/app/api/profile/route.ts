import { destroySession } from "@/server/auth/session";
import { db } from "@/server/db";
import { route } from "@/server/http";
import { deleteAccount, deleteInput, profileInput } from "@/server/services/accounts";

export const PATCH = route({ access: "user", body: profileInput }, async ({ user, body }) => {
  await db.userProfile.update({ where: { userId: user.id }, data: body });
});

export const DELETE = route({ access: "user", body: deleteInput, limit: { max: 10, seconds: 900 } }, async ({ user, body }) => {
  await deleteAccount(user, body);
  await destroySession();
});
