import { route } from "@/server/http";
import { addFriend, addFriendInput } from "@/server/services/friends";

export const POST = route({ access: "user", body: addFriendInput, limit: { max: 20, seconds: 60 } }, async ({ user, body }) => addFriend(user.id, body.code));
