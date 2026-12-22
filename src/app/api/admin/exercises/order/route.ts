import { route } from "@/server/http";
import { reorderExercises, reorderInput } from "@/server/services/admin/exercises";

export const PUT = route({ access: "admin", body: reorderInput }, async ({ user, body }) => reorderExercises(user, body));
