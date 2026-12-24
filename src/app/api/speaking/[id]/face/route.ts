import { route } from "@/server/http";
import { openFace } from "@/server/services/face";

export const POST = route({ access: "user", limit: { max: 6, seconds: 60 } }, async ({ user, params }) => openFace(user, params.id!));
