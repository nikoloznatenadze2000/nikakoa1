import "server-only";
import type { SessionKind } from "@/generated/prisma/enums";
import { db } from "../db";

/** Best finished score per material for one module. */
export async function bestScores(userId: string, kind: SessionKind): Promise<Map<string, number>> {
  const rows = await db.learningSession.groupBy({ by: ["refId"], where: { userId, kind, completedAt: { not: null }, refId: { not: null } }, _max: { score: true } });
  return new Map(rows.map((r) => [r.refId!, r._max.score ?? 0]));
}
