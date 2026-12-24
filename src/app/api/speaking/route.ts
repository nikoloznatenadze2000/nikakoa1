import { TUTOR_COOKIE, tutorById } from "@/lib/tutors";
import { route } from "@/server/http";
import { startSpeaking, startSpeakingInput } from "@/server/services/speaking";

export const maxDuration = 120;
export const POST = route({ access: "user", body: startSpeakingInput, limit: { max: 10, seconds: 60 } }, async ({ req, user, body }) => startSpeaking(user, body, tutorById(req.cookies.get(TUTOR_COOKIE)?.value)));
