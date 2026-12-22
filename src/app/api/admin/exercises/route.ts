import { route } from "@/server/http";
import { createExercise, createExerciseInput } from "@/server/services/admin/exercises";

export const POST = route({ access: "admin", body: createExerciseInput }, async ({ user, body }) => createExercise(user, body));
