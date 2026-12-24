import "server-only";
import type { Heard, HeardWord } from "@/lib/speaking";
import type { CurrentUser } from "../auth/session";
import { env } from "../env";
import { unavailable } from "../errors";
import { log } from "../log";
import { rateLimit } from "../rate-limit";
import { speechConfig, transcribe } from "./speech";

const PHRASES_PER_DAY = 400;
const WEAK_SOUND = 60;

const azureOn = () => Boolean(env().AZURE_SPEECH_KEY && env().AZURE_SPEECH_REGION);

/** Whether the site itself can listen. Otherwise the browser's recogniser does. */
export const canHear = () => azureOn() || speechConfig().stt;

interface Scored {
  AccuracyScore?: number;
  PronunciationAssessment?: { AccuracyScore?: number };
}
interface AzureResult {
  RecognitionStatus: string;
  DisplayText?: string;
  NBest?: { Display?: string; Words?: (Scored & { Word: string; Phonemes?: (Scored & { Phoneme?: string })[] })[] }[];
}

/** The service reports a score beside the word or one level down, depending on its version. */
const scoreOf = (item: Scored) => item.AccuracyScore ?? item.PronunciationAssessment?.AccuracyScore;

async function azure(audio: ArrayBuffer, language: string, reference?: string): Promise<AzureResult> {
  const e = env();
  const headers: Record<string, string> = {
    "Ocp-Apim-Subscription-Key": e.AZURE_SPEECH_KEY!,
    "content-type": "audio/wav; codecs=audio/pcm; samplerate=16000",
    accept: "application/json",
  };
  if (reference) {
    const settings = { ReferenceText: reference, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive" };
    headers["Pronunciation-Assessment"] = Buffer.from(JSON.stringify(settings)).toString("base64");
  }
  const url = `https://${e.AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${language}&format=detailed&profanity=raw`;
  const response = await fetch(url, { method: "POST", headers, body: audio, signal: AbortSignal.timeout(20_000) }).catch((error) => {
    log.error("hearing.network", error);
    throw unavailable("მეტყველების სერვისი მიუწვდომელია");
  });
  if (!response.ok) {
    log.error("hearing.failed", new Error(`HTTP ${response.status}`));
    throw unavailable("მეტყველების სერვისი მიუწვდომელია");
  }
  return (await response.json()) as AzureResult;
}

function wordsOf(result: AzureResult): HeardWord[] {
  return (result.NBest?.[0]?.Words ?? []).flatMap((w) => {
    const score = scoreOf(w);
    if (score === undefined) return [];
    const weakSounds = (w.Phonemes ?? []).filter((p) => p.Phoneme && (scoreOf(p) ?? 100) < WEAK_SOUND).map((p) => p.Phoneme!);
    return [{ word: w.Word, score, weakSounds: weakSounds.slice(0, 6) }];
  });
}

/**
 * Turns a phrase into text and scores each word. `reference` is the word being practised;
 * in free conversation the recognised text takes its place. Georgian is only turned into text.
 */
export async function hear(user: CurrentUser, file: File, { reference, georgian = false }: { reference?: string; georgian?: boolean } = {}): Promise<Heard> {
  await rateLimit(`hear:${user.id}`, PHRASES_PER_DAY, 24 * 60 * 60);
  if (!azureOn()) return { text: await transcribe(file, georgian ? "ka" : "en"), words: null };
  const audio = await file.arrayBuffer();
  const language = georgian ? "ka-GE" : user.profile.accent === "GB" ? "en-GB" : "en-US";
  if (reference) return { text: reference, words: wordsOf(await azure(audio, language, reference)) };
  const heard = await azure(audio, language);
  const text = (heard.NBest?.[0]?.Display ?? heard.DisplayText ?? "").trim();
  if (!text || georgian) return { text, words: null };
  // The conversation can go on without scores, so a failure here does not lose what was said.
  const words = await azure(audio, language, text).then(wordsOf, () => null);
  return { text, words };
}
