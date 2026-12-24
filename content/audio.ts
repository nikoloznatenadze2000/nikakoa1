import { createHash } from "node:crypto";
import type { Accent } from "../src/generated/prisma/enums";

export interface Clip {
  /** Storage key. A hash, so the file name never gives a listening answer away. */
  key: string;
  accent: Accent;
  /** `say` corrects single words the speech model would mispronounce: word to IPA. */
  lines: { voice: string; text: string; say?: Record<string, string> }[];
}

// The reader says single words and letters. One speaker does both accents, from American or British sounds:
// the British voices blur single words (a speech recogniser heard "these" as "days" and "cup" as "you cup").
const VOICES: Record<Accent, { female: string; male: string; narrator: string; reader: string }> = {
  US: { female: "af_heart", male: "am_michael", narrator: "am_fenrir", reader: "af_heart" },
  GB: { female: "bf_emma", male: "bm_george", narrator: "bf_isabella", reader: "af_heart" },
};

const WOMEN = new Set([
  "Ana", "Anna", "Eka", "Emma", "Irma", "Kate", "Lika", "Mari", "Maya", "Mia", "Nata", "Nia",
  "Receptionist", "Salome", "Secretary", "Sophie", "Sopho", "Tako", "Assistant", "Clerk",
]);

const SPEAKER = /^([A-Z][A-Za-z ]{0,20}):\s+(.+)$/;

/** Turns a transcript into one voiced clip. Two speakers never share a voice. */
export function clip(script: string, accent: Accent, voice?: "narrator" | "reader", say?: Record<string, string>): Clip {
  const cast = VOICES[accent];
  const parsed = script.split("\n").map((line) => {
    const match = line.match(SPEAKER);
    return match ? { speaker: match[1]!, text: match[2]! } : { speaker: null, text: line };
  });
  const names = [...new Set(parsed.flatMap((l) => (l.speaker ? [l.speaker] : [])))];
  const voices = new Map<string, string>();
  for (const name of names) {
    const preferred = WOMEN.has(name) ? cast.female : cast.male;
    const taken = [...voices.values()];
    voices.set(name, taken.includes(preferred) ? (preferred === cast.female ? cast.male : cast.female) : preferred);
  }
  const lines = parsed.map((l) => ({ voice: l.speaker ? voices.get(l.speaker)! : voice ? cast[voice] : cast.female, text: l.text, ...(say && { say }) }));
  const hash = createHash("sha256").update(JSON.stringify(lines) + (voice === "reader" && accent === "GB" ? "GB" : "")).digest("hex").slice(0, 24);
  return { key: `seed/${hash}.mp3`, accent, lines };
}

interface Spoken {
  transcript: string;
  accent: Accent;
}

export const listeningClip = (item: Spoken) => clip(item.transcript, item.accent, "narrator");

/** The same conversation in the other accent. Only for conversations: a narrated text has no second cast. */
export function otherAccentClip(item: Spoken): Clip | undefined {
  const speakers = new Set(item.transcript.split("\n").map((line) => line.match(SPEAKER)?.[1]));
  if (speakers.size < 2 || speakers.has(undefined)) return undefined;
  return listeningClip({ ...item, accent: item.accent === "GB" ? "US" : "GB" });
}
