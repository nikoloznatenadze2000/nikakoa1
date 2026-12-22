import { route } from "@/server/http";
import { finishSpeaking } from "@/server/services/speaking";

export const maxDuration = 120;
export const POST = route({ access: "user", limit: { max: 10, seconds: 60 } }, async ({ user, params }) => finishSpeaking(user, params.id!));
