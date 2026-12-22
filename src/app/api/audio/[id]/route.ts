import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import { route } from "@/server/http";
import { storageFor, type ByteRange } from "@/server/services/storage";

/** Browsers need byte ranges to seek inside an audio file. */
function parseRange(header: string | null, size: number): ByteRange | null | "invalid" {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end || start >= size ? "invalid" : { start, end };
}

export const GET = route({ access: "user" }, async ({ req, params }) => {
  const audio = await db.audioFile.findUnique({ where: { id: params.id! } });
  if (!audio) throw notFound("აუდიო ვერ მოიძებნა");
  const range = parseRange(req.headers.get("range"), audio.sizeBytes);
  if (range === "invalid") return new Response(null, { status: 416, headers: { "content-range": `bytes */${audio.sizeBytes}` } });

  const { stream } = await storageFor(audio.storage)
    .read(audio.key, range ?? undefined)
    .catch(() => {
      throw notFound("აუდიოფაილი საცავში ვერ მოიძებნა");
    });
  const headers = new Headers({
    "content-type": audio.mimeType,
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=86400",
    "content-length": String(range ? range.end - range.start + 1 : audio.sizeBytes),
  });
  if (range) headers.set("content-range", `bytes ${range.start}-${range.end}/${audio.sizeBytes}`);
  return new Response(stream, { status: range ? 206 : 200, headers });
});
