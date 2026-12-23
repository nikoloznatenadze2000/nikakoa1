import type { ReadingContent } from "../types";
import { A1_TEXTS } from "./a1";
import { A2_TEXTS } from "./a2";
import { B1_TEXTS } from "./b1";
import { B2_TEXTS } from "./b2";
import { C1_TEXTS } from "./c1";
import { C2_TEXTS } from "./c2";

/** Texts added after the first ten, original unless the last paragraph names an author in the public domain. */
export const MORE_READINGS: ReadingContent[] = [...A1_TEXTS, ...A2_TEXTS, ...B1_TEXTS, ...B2_TEXTS, ...C1_TEXTS, ...C2_TEXTS];
