import { route } from "@/server/http";
import { finishSession } from "@/server/services/learning";

export const POST = route({ access: "user" }, async ({ user, params }) => finishSession(user, params.id!));
