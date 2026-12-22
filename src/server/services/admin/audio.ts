import "server-only";
import { randomUUID } from "node:crypto";
import type { CurrentUser } from "../../auth/session";
import { db } from "../../db";
import { badRequest, conflict, notFound } from "../../errors";
import { audioUrl } from "../audio-url";
import { defaultStorage, storageFor } from "../storage";
import { audit } from "./audit";

const MAX_BYTES = 25 * 1024 * 1024;

const startsWith = (bytes: Uint8Array, text: string, at = 0) => [...text].every((c, i) => bytes[at + i] === c.charCodeAt(0));

/** The file's own signature decides its type; names and headers sent by the browser are not trusted. */
export function detectAudio(bytes: Uint8Array): { mimeType: string; extension: string } | null {
  if (startsWith(bytes, "ID3") || (bytes[0] === 0xff && (bytes[1]! & 0xe6) === 0xe2)) return { mimeType: "audio/mpeg", extension: "mp3" };
  if (startsWith(bytes, "RIFF") && startsWith(bytes, "WAVE", 8)) return { mimeType: "audio/wav", extension: "wav" };
  if (startsWith(bytes, "OggS")) return { mimeType: "audio/ogg", extension: "ogg" };
  if (startsWith(bytes, "ftyp", 4)) return { mimeType: "audio/mp4", extension: "m4a" };
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return { mimeType: "audio/webm", extension: "webm" };
  return null;
}

export async function uploadAudio(actor: CurrentUser, form: FormData) {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) throw badRequest("აირჩიე აუდიოფაილი.");
  if (file.size > MAX_BYTES) throw badRequest("ფაილი 25 მბ-ზე დიდია.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectAudio(bytes);
  if (!kind) throw badRequest("ფორმატი არ არის მხარდაჭერილი. ატვირთე MP3, WAV, OGG, M4A ან WebM.");

  const storage = defaultStorage();
  const key = `uploads/${randomUUID()}.${kind.extension}`;
  await storageFor(storage).put(key, bytes, kind.mimeType);
  const row = await db.audioFile.create({ data: { key, storage, source: "UPLOAD", title: file.name.slice(0, 200), mimeType: kind.mimeType, sizeBytes: bytes.length } });
  await audit(actor.id, "upload", "audio", row.id, { title: row.title });
  return { id: row.id, title: row.title, url: audioUrl(row.id) };
}

const usage = { _count: { select: { exercises: true, listening: true, vocabularyUs: true, vocabularyGb: true } } } as const;
const used = (c: { exercises: number; listening: number; vocabularyUs: number; vocabularyGb: number }) => c.exercises + c.listening + c.vocabularyUs + c.vocabularyGb;

export async function listAudio(filter: { q?: string; source?: "TTS" | "UPLOAD"; page: number }) {
  const where = { source: filter.source, ...(filter.q && { title: { contains: filter.q, mode: "insensitive" as const } }) };
  const size = 20;
  const [total, rows] = await Promise.all([db.audioFile.count({ where }), db.audioFile.findMany({ where, include: usage, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: (filter.page - 1) * size, take: size })]);
  return { total, pages: Math.max(1, Math.ceil(total / size)), rows: rows.map((r) => ({ id: r.id, title: r.title, source: r.source, sizeBytes: r.sizeBytes, durationMs: r.durationMs, createdAt: r.createdAt, uses: used(r._count), url: audioUrl(r.id) })) };
}

export async function deleteAudio(actor: CurrentUser, id: string) {
  const row = await db.audioFile.findUnique({ where: { id }, include: usage });
  if (!row) throw notFound("აუდიო ვერ მოიძებნა");
  if (used(row._count) > 0) throw conflict("ეს ჩანაწერი მასალაში გამოიყენება. ჯერ ჩაანაცვლე იქ.");
  await db.audioFile.delete({ where: { id } });
  await storageFor(row.storage).remove(row.key);
  await audit(actor.id, "delete", "audio", id, { title: row.title });
}
