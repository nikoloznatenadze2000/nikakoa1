import "server-only";
import type { Cefr } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "@/lib/labels";
import { db } from "../db";

export interface Certificate {
  level: Cefr;
  /** The best passing score. */
  score: number;
  /** When the exam was first passed. */
  passedAt: Date;
}

/** One certificate for every level whose exam the learner has passed, lowest level first. */
export async function listCertificates(userId: string): Promise<Certificate[]> {
  const rows = await db.testResult.findMany({
    where: { userId, passed: true, assessment: { kind: "LEVEL_EXAM", level: { isNot: null } } },
    orderBy: { createdAt: "asc" },
    select: { score: true, createdAt: true, assessment: { select: { level: { select: { cefr: true } } } } },
  });
  const byLevel = new Map<Cefr, Certificate>();
  for (const { score, createdAt, assessment } of rows) {
    const level = assessment!.level!.cefr;
    const known = byLevel.get(level);
    byLevel.set(level, { level, score: Math.max(score, known?.score ?? 0), passedAt: known?.passedAt ?? createdAt });
  }
  return CEFR_ORDER.flatMap((level) => byLevel.get(level) ?? []);
}
