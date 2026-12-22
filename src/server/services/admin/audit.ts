import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "../../db";

export async function audit(actorId: string, action: string, entity: string, entityId?: string, detail?: Prisma.InputJsonValue) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, detail } });
}
