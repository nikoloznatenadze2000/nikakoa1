import { route } from "@/server/http";
import { deleteAudio } from "@/server/services/admin/audio";

export const DELETE = route({ access: "admin" }, async ({ user, params }) => deleteAudio(user, params.id!));
