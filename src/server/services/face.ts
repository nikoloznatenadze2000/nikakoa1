import "server-only";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { env } from "../env";
import { notFound, unavailable } from "../errors";
import { log } from "../log";
import { consume, refund } from "./usage";

/** Ready-made faces from https://anam.ai/docs/personas/avatars/gallery */
const FACES: Record<string, string> = {
  mia: "edf6fdcb-acab-44b8-b974-ded72665ee26",
  bella: "dc9aa3e1-32f2-499e-9921-ecabac1076fc",
  layla: "ae2ea8c1-db28-47e3-b6ea-493e4ed3c554",
};
const DEFAULT_FACE = "mia";
/** ANAM_AVATAR_ID takes one of the names above or any id from Anam. */
const avatarId = (choice = DEFAULT_FACE) => FACES[choice.toLowerCase()] ?? choice;
// The voice from Anam's own examples.
const VOICE = "6bfbe25a-979d-40f3-a92b-5394170af54b";
/** Minutes cost money, so a forgotten tab cannot run on. The Anam plan may cut it shorter. */
const MAX_SECONDS = 600;

export const faceEnabled = () => Boolean(env().ANAM_API_KEY);

/** A short-lived pass with which the browser opens one video call. The API key stays here. */
export async function openFace(user: CurrentUser, sessionId: string): Promise<{ token: string }> {
  if (!faceEnabled()) throw unavailable("ვიდეო არ არის ჩართული");
  const session = await db.speakingSession.findFirst({ where: { id: sessionId, userId: user.id, endedAt: null }, select: { id: true } });
  if (!session) throw notFound("საუბარი ვერ მოიძებნა");
  await consume(user, "aiFace");
  try {
    const response = await fetch("https://api.anam.ai/v1/auth/session-token", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env().ANAM_API_KEY}` },
      body: JSON.stringify({
        // The face only says what our tutor writes; Anam's own model stays off.
        personaConfig: {
          name: "Tutor",
          avatarId: avatarId(env().ANAM_AVATAR_ID),
          voiceId: env().ANAM_VOICE_ID ?? VOICE,
          llmId: "CUSTOMER_CLIENT_V1",
          systemPrompt: "",
          skipGreeting: true,
          maxSessionLengthSeconds: MAX_SECONDS,
        },
        maxSessions: 1,
        expiresInSeconds: 120,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const data = (await response.json().catch(() => null)) as { sessionToken?: string } | null;
    if (!response.ok || !data?.sessionToken) throw new Error(`HTTP ${response.status}`);
    return { token: data.sessionToken };
  } catch (error) {
    await refund(user, "aiFace");
    log.error("face.failed", error);
    throw unavailable("ვიდეო ვერ ჩაირთო");
  }
}
