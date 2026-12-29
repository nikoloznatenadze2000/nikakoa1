import { z } from "zod";
import { route } from "@/server/http";
import { startCheckout } from "@/server/services/payments";

const body = z.object({ agreed: z.literal(true, "მონიშნე, რომ ეთანხმები ყოველთვიურ ჩამოჭრას") });

export const POST = route({ access: "user", body, limit: { max: 10, seconds: 600 } }, async ({ user }) => startCheckout(user));
