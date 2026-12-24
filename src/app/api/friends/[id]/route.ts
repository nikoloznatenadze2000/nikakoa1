import { route } from "@/server/http";
import { removeFriend, setSharedGoal, sharedGoalInput } from "@/server/services/friends";

export const PATCH = route({ access: "user", body: sharedGoalInput }, async ({ user, params, body }) => setSharedGoal(user.id, params.id!, body.weeklyXp));
export const DELETE = route({ access: "user" }, async ({ user, params }) => removeFriend(user.id, params.id!));
