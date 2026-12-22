import { route } from "@/server/http";
import { claimChallenge } from "@/server/services/activity";

export const POST = route({ access: "user" }, async ({ user, params }) => claimChallenge(user.id, user.profile.timezone, params.id!));
