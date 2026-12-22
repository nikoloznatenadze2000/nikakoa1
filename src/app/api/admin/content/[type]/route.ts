import { z } from "zod";
import { route } from "@/server/http";
import { createContent, resourceOr404 } from "@/server/services/admin/content";

export const POST = route({ access: "admin", body: z.record(z.string(), z.unknown()) }, async ({ user, params, body }) => createContent(user, resourceOr404(params.type!), body));
