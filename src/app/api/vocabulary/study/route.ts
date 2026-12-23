import { route } from "@/server/http";
import { studyInput, studyTopic } from "@/server/services/vocabulary";

export const POST = route({ access: "user", body: studyInput, limit: { max: 30, seconds: 60 } }, async ({ user, body }) => studyTopic(user, body));
