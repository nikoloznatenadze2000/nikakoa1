import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { TUTORS, type Tutor } from "@/lib/tutors";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { env } from "../env";
import { notFound, unavailable } from "../errors";
import { log } from "../log";
import { consume, refund } from "./usage";

const API = "https://api.anam.ai/v1";
/** Minutes cost money, so a forgotten tab cannot run on. The Anam plan may cut it shorter. */
const MAX_SECONDS = 600;
/** Making a face can take longer than anyone waits; it goes on in the background. */
const PATIENCE_MS = 25_000;
/** Anam allows few image checks a day, so a failed upload is not repeated at once. */
const RETRY_MS = 30 * 60_000;

export const faceEnabled = () => Boolean(env().ANAM_API_KEY);

async function anam<T>(route: string, init: RequestInit & { timeout: number }): Promise<T> {
  const { timeout, headers, ...rest } = init;
  const response = await fetch(`${API}${route}`, { ...rest, headers: { ...headers, authorization: `Bearer ${env().ANAM_API_KEY}` }, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
}

const avatars = new Map<Tutor["id"], { id: Promise<string>; failedAt?: number }>();

/** The name under which the face is kept in the site's Anam account. */
const avatarName = (tutor: Tutor) => `LinguaPro ${tutor.name}`;

async function findOrCreate(tutor: Tutor): Promise<string> {
  const displayName = avatarName(tutor);
  const { data } = await anam<{ data: { id: string; displayName: string }[] }>(`/avatars?perPage=100&search=${encodeURIComponent(displayName)}`, { timeout: 15_000 });
  const existing = data.find((a) => a.displayName === displayName);
  if (existing) return existing.id;
  const image = await readFile(path.join(process.cwd(), "public", "tutors", `${tutor.id}.png`));
  const form = new FormData();
  form.set("displayName", displayName);
  form.set("imageProcessing", "preserve");
  form.set("imageFile", new File([new Uint8Array(image)], `${tutor.id}.png`, { type: "image/png" }));
  return (await anam<{ id: string }>("/avatars", { method: "POST", body: form, timeout: 180_000 })).id;
}

/** The first call uploads the tutor's photo to Anam; after that its id is remembered. */
function avatarOf(tutor: Tutor): Promise<string> {
  const known = avatars.get(tutor.id);
  if (known && !(known.failedAt && Date.now() - known.failedAt > RETRY_MS)) return known.id;
  const entry: { id: Promise<string>; failedAt?: number } = { id: findOrCreate(tutor) };
  entry.id.catch((error) => {
    entry.failedAt = Date.now();
    log.error("face.avatar", error, { tutor: tutor.id });
  });
  avatars.set(tutor.id, entry);
  return entry.id;
}

/** Starts making the face while the learner is still looking at the page. */
export function prepareFace(tutor: Tutor) {
  if (faceEnabled()) avatarOf(tutor).catch(() => {});
}

/** A short-lived pass with which the browser opens one video call. The API key stays here. */
export async function openFace(user: CurrentUser, sessionId: string, tutor: Tutor = TUTORS[0]): Promise<{ token: string }> {
  if (!faceEnabled()) throw unavailable("ვიდეო არ არის ჩართული");
  const session = await db.speakingSession.findFirst({ where: { id: sessionId, userId: user.id, endedAt: null }, select: { id: true } });
  if (!session) throw notFound("საუბარი ვერ მოიძებნა");
  await consume(user, "aiFace");
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const tooLong = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error("The face is not ready yet")), PATIENCE_MS)));
    const avatarId = await Promise.race([avatarOf(tutor), tooLong]);
    const { sessionToken } = await anam<{ sessionToken?: string }>("/auth/session-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        // The face only says what our tutor writes; Anam's own model stays off.
        personaConfig: { name: tutor.name, avatarId, voiceId: tutor.voiceId, llmId: "CUSTOMER_CLIENT_V1", systemPrompt: "", skipGreeting: true, maxSessionLengthSeconds: MAX_SECONDS },
        maxSessions: 1,
        expiresInSeconds: 120,
      }),
      timeout: 15_000,
    });
    if (!sessionToken) throw new Error("No session token");
    return { token: sessionToken };
  } catch (error) {
    await refund(user, "aiFace");
    log.error("face.failed", error);
    throw unavailable("ვიდეო ვერ ჩაირთო");
  } finally {
    clearTimeout(timer);
  }
}
