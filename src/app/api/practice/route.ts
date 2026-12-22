import { route } from "@/server/http";
import { generatePractice } from "@/server/services/ai-practice";

export const POST = route({ access: "user", limit: { max: 5, seconds: 60 } }, async ({ user }) => generatePractice(user));
