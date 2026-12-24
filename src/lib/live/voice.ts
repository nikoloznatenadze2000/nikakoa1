type Voice = Pick<SpeechSynthesisVoice, "name" | "lang">;

/** Browsers do not say whose voice it is, so the names used by Windows, macOS, iOS, Android and Chrome are listed. */
const WOMEN = /female|google us english|\b(aria|jenny|michelle|ana|emma|ava|zira|sonia|libby|maisie|hazel|susan|samantha|allison|joelle|nicky|noelle|zoe|kate|serena|martha|stephanie|karen|moira|tessa|catherine|heera|neerja|natasha|clara)\b/i;

/** The learner's accent comes first; for a woman's voice another English accent is better than a man. */
export function pickVoice<V extends Voice>(voices: V[], lang: string, woman = false): V | null {
  const inEnglish = voices.filter((v) => v.lang.startsWith("en"));
  const inAccent = inEnglish.filter((v) => v.lang.replace("_", "-") === lang);
  const isWoman = (v: V) => WOMEN.test(v.name);
  return (woman ? (inAccent.find(isWoman) ?? inEnglish.find(isWoman)) : undefined) ?? inAccent[0] ?? inEnglish[0] ?? null;
}
