import { route } from "@/server/http";
import { writeTestReport } from "@/server/services/ai-practice";

export const POST = route({ access: "user", limit: { max: 10, seconds: 60 } }, async ({ user, params }) => writeTestReport(user, params.id!));
