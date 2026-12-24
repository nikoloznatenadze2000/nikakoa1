import "server-only";
import type { Accent } from "@/generated/prisma/enums";
import { env } from "../env";
import { unavailable } from "../errors";
import { log } from "../log";

/** Optional server speech through any OpenAI-compatible audio API. The browser engine is used when this is off. */
export function speechConfig() {
  const e = env();
  const base = Boolean(e.SPEECH_API_URL && e.SPEECH_API_KEY);
  return { tts: base && Boolean(e.SPEECH_TTS_MODEL && e.SPEECH_VOICE_US), stt: base && Boolean(e.SPEECH_STT_MODEL) };
}

async function call(path: string, init: { body: BodyInit; headers?: Record<string, string> }) {
  const e = env();
  const response = await fetch(`${e.SPEECH_API_URL!.replace(/\/$/, "")}${path}`, {
    method: "POST",
    body: init.body,
    headers: { authorization: `Bearer ${e.SPEECH_API_KEY}`, ...init.headers },
    signal: AbortSignal.timeout(30_000),
  }).catch((error) => {
    log.error("speech.network", error, { path });
    throw unavailable("ხმის სერვისი მიუწვდომელია");
  });
  if (!response.ok) {
    log.error("speech.failed", new Error(`HTTP ${response.status}`), { path });
    throw unavailable("ხმის სერვისი მიუწვდომელია");
  }
  return response;
}

export async function synthesize(text: string, accent: Accent) {
  if (!speechConfig().tts) throw unavailable("სერვერის ხმა არ არის ჩართული");
  const e = env();
  const response = await call("/audio/speech", {
    body: JSON.stringify({ model: e.SPEECH_TTS_MODEL, voice: accent === "GB" ? (e.SPEECH_VOICE_GB ?? e.SPEECH_VOICE_US) : e.SPEECH_VOICE_US, input: text, response_format: "mp3" }),
    headers: { "content-type": "application/json" },
  });
  return response.arrayBuffer();
}

export async function transcribe(file: File, language: "en" | "ka" = "en") {
  if (!speechConfig().stt) throw unavailable("მეტყველების ამოცნობა სერვერზე არ არის ჩართული");
  const form = new FormData();
  form.set("file", file, file.name || "speech.webm");
  form.set("model", env().SPEECH_STT_MODEL!);
  form.set("language", language);
  const response = await call("/audio/transcriptions", { body: form });
  const data = (await response.json()) as { text?: string };
  return (data.text ?? "").trim();
}
