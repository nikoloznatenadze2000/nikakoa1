import { TUTOR_COOKIE, tutorById } from "@/lib/tutors";
import { route } from "@/server/http";
import { speakTurn, turnInput } from "@/server/services/speaking";

export const maxDuration = 120;
export const POST = route({ access: "user", body: turnInput, limit: { max: 20, seconds: 60 } }, async ({ req, user, params, body }) => speakTurn(user, params.id!, body, tutorById(req.cookies.get(TUTOR_COOKIE)?.value)));
