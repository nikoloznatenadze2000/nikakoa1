import { ruleClip, ruleTexts, type RuleTopic } from "../../../content/reading-rules";
import type { Accent } from "@/generated/prisma/enums";
import { db } from "@/server/db";
import { audioUrl } from "./audio-url";

/** Address of the recording for every text of a topic. A text without one is read by the browser. */
export async function ruleRecordings(topic: Pick<RuleTopic, "sounds" | "sentences" | "pairs">, accent: Accent): Promise<Record<string, string>> {
  const byKey = new Map(ruleTexts(topic).map((text) => [ruleClip(text, accent).key, text]));
  const files = await db.audioFile.findMany({ where: { key: { in: [...byKey.keys()] } }, select: { id: true, key: true } });
  return Object.fromEntries(files.map((f) => [byKey.get(f.key)!, audioUrl(f.id)]));
}
