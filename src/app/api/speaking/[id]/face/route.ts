import { TUTOR_COOKIE, tutorById } from "@/lib/tutors";
import { route } from "@/server/http";
import { openFace } from "@/server/services/face";

export const maxDuration = 60;
export const POST = route({ access: "user", limit: { max: 6, seconds: 60 } }, async ({ req, user, params }) => openFace(user, params.id!, tutorById(req.cookies.get(TUTOR_COOKIE)?.value)));
