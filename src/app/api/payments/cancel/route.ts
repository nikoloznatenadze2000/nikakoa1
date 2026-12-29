import { route } from "@/server/http";
import { cancelRenewal } from "@/server/services/payments";

export const POST = route({ access: "user", limit: { max: 10, seconds: 60 } }, async ({ user }) => cancelRenewal(user.id));
