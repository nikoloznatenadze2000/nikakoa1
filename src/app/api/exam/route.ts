import { route } from "@/server/http";
import { checkTask, examInput } from "@/server/services/exam";

export const POST = route({ access: "user", body: examInput, limit: { max: 60, seconds: 60 } }, async ({ user, body }) => checkTask(user.id, body));
