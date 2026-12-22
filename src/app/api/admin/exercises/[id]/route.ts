import { route } from "@/server/http";
import { deleteExercise, exerciseInput, updateExercise } from "@/server/services/admin/exercises";

export const PUT = route({ access: "admin", body: exerciseInput }, async ({ user, params, body }) => updateExercise(user, params.id!, body));
export const DELETE = route({ access: "admin" }, async ({ user, params }) => deleteExercise(user, params.id!));
