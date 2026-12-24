import "server-only";
import type { Clip } from "../../../content/audio";
import { db } from "../db";
import { audioUrl } from "./audio-url";

/** Address of the recording for every text. A text without one is left out, and the browser reads it. */
export async function recordingUrls(clips: Record<string, Clip>): Promise<Record<string, string>> {
  const files = await db.audioFile.findMany({ where: { key: { in: Object.values(clips).map((c) => c.key) } }, select: { id: true, key: true } });
  const ids = new Map(files.map((f) => [f.key, f.id]));
  return Object.fromEntries(Object.entries(clips).flatMap(([text, { key }]) => (ids.has(key) ? [[text, audioUrl(ids.get(key)!)]] : [])));
}
