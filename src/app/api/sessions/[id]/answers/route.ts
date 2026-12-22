import { route } from "@/server/http";
import { answerInput, submitAnswer } from "@/server/services/learning";

export const POST = route({ access: "user", body: answerInput, limit: { max: 240, seconds: 60 } }, async ({ user, params, body }) =>
  submitAnswer(user, params.id!, body),
);
