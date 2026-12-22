import { route } from "@/server/http";
import { resetPassword } from "@/server/services/admin/users";

export const POST = route({ access: "admin", limit: { max: 20, seconds: 60 } }, async ({ user, params }) => resetPassword(user, params.id!));
