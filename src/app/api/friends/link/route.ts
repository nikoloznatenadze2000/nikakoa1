import { route } from "@/server/http";
import { resetFriendCode } from "@/server/services/friends";

/** Replaces the invitation link. */
export const POST = route({ access: "user", limit: { max: 10, seconds: 60 } }, async ({ user }) => resetFriendCode(user.id));
