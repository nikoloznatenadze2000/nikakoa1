/** Splits text so that every word, or known phrase, can be tapped for its meaning. */

export interface Piece {
  text: string;
  /** Lower-case key of the meaning; absent for spaces, punctuation and unknown words. */
  key?: string;
  isWord: boolean;
}

const WORD = /[\p{L}][\p{L}'-]*/gu;
const MAX_PHRASE = 8;

export const plain = (text: string) => text.replace(/[’‘]/g, "'").toLowerCase();

/** Longest known phrase first, so "of course" is one piece and not two. */
export function toPieces(text: string, known: (key: string) => boolean): Piece[] {
  const words = [...text.matchAll(WORD)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
  const pieces: Piece[] = [];
  let at = 0;
  for (let i = 0; i < words.length; ) {
    let size = Math.min(MAX_PHRASE, words.length - i);
    let key = "";
    for (; size > 0; size--) {
      key = plain(text.slice(words[i]!.start, words[i + size - 1]!.end)).replace(/\s+/g, " ");
      if (known(key)) break;
    }
    const last = words[i + Math.max(1, size) - 1]!;
    if (words[i]!.start > at) pieces.push({ text: text.slice(at, words[i]!.start), isWord: false });
    pieces.push({ text: text.slice(words[i]!.start, last.end), isWord: true, ...(size > 0 && { key }) });
    at = last.end;
    i += Math.max(1, size);
  }
  if (at < text.length) pieces.push({ text: text.slice(at), isWord: false });
  return pieces;
}

const sentences = (text: string) => text.match(/[^.!?]+(?:[.!?]+["”“»]*|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [];

/** Sentences beside their translations. A paragraph that was translated more freely stays whole. */
export function pairSentences(en: string, ka: string): { en: string; ka: string }[] {
  const [left, right] = [sentences(en), sentences(ka)];
  return left.length === right.length ? left.map((s, i) => ({ en: s, ka: right[i]! })) : [{ en, ka }];
}

/** Dictionary forms a word in a text may come from: "villages" from "village", "studied" from "study". */
export function baseForms(word: string): string[] {
  const forms = [word];
  for (const [ending, ...stems] of [["ies", "y"], ["ied", "y"], ["es", ""], ["s", ""], ["ing", "", "e"], ["ed", "", "e"], ["'s", ""]] as const) {
    if (!word.endsWith(ending) || word.length - ending.length < 2) continue;
    const stem = word.slice(0, -ending.length);
    forms.push(...stems.map((s) => stem + s));
    if (/(.)\1$/.test(stem)) forms.push(stem.slice(0, -1));
  }
  return forms;
}
