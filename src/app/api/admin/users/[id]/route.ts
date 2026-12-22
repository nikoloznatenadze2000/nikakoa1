import { route } from "@/server/http";
import { updateUser, userInput } from "@/server/services/admin/users";

export const PATCH = route({ access: "admin", body: userInput }, async ({ user, params, body }) => updateUser(user, params.id!, body));
