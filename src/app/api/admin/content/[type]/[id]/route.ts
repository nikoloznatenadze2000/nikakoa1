import { z } from "zod";
import { route } from "@/server/http";
import { deleteContent, resourceOr404, setPublished, updateContent } from "@/server/services/admin/content";

export const PUT = route({ access: "admin", body: z.record(z.string(), z.unknown()) }, async ({ user, params, body }) => updateContent(user, resourceOr404(params.type!), params.id!, body));
export const PATCH = route({ access: "admin", body: z.object({ isPublished: z.boolean() }) }, async ({ user, params, body }) => setPublished(user, resourceOr404(params.type!), params.id!, body.isPublished));
export const DELETE = route({ access: "admin" }, async ({ user, params }) => deleteContent(user, resourceOr404(params.type!), params.id!));
