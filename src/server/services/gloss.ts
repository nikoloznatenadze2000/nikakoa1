import "server-only";
import { GLOSSARY } from "../../../content/glossary";
import { baseForms, plain, toPieces } from "@/lib/gloss";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { wordsByIds, type Word } from "./vocabulary";

export interface Gloss {
  ka: string;
  /** Set when the word is in the dictionary and can be saved for review. */
  word?: Word;
}
export type Glosses = Record<string, Gloss>;

/** The meaning of every known word and phrase in the given texts, keyed the way toPieces() looks them up. */
export async function glossesFor(user: CurrentUser, texts: string[]): Promise<Glosses> {
  const keys = new Set(texts.flatMap((t) => toPieces(t, (k) => GLOSSARY.has(k)).flatMap((p) => (p.isWord ? [p.key ?? plain(p.text)] : []))));
  const forms = [...new Set([...keys].flatMap(baseForms))];
  const rows = await db.vocabulary.findMany({ where: { ownerId: null, word: { in: forms, mode: "insensitive" } }, select: { id: true, word: true } });
  const byId = new Map((await wordsByIds(user, rows.map((r) => r.id))).map((w) => [w.word.toLowerCase(), w]));

  const glosses: Glosses = {};
  for (const key of keys) {
    const word = baseForms(key).map((f) => byId.get(f)).find(Boolean);
    // The glossary knows the sense used in the text; the dictionary covers words an editor adds later.
    const ka = GLOSSARY.get(key) ?? word?.translationKa;
    if (ka) glosses[key] = { ka, word };
  }
  return glosses;
}
