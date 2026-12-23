import type { Cefr } from "../../src/generated/prisma/enums";
import type { Word } from "../types";
import { BASICS } from "./basics";
import { CITY } from "./city";
import { FOOD } from "./food";
import { HEALTH } from "./health";
import { HOME } from "./home";
import { LEISURE } from "./leisure";
import { COMMUNICATION, EDUCATION, EVERYDAY, RELATIONSHIPS, TRAVEL } from "./life";
import { NATURE } from "./nature";
import { PEOPLE } from "./people";
import { IDIOMS, PHRASAL_VERBS, PHRASES } from "./phrases";
import { SHOPPING } from "./shopping";
import { SOCIETY } from "./society";
import { BUSINESS, MONEY, TECHNOLOGY } from "./work";

/** A dictionary word with its level in front. */
export type Row = [cefr: Cefr, ...word: Word];

const [FINANCE, ACCOUNTING, TAXATION] = MONEY;

const BY_CATEGORY: Record<string, Row[]> = {
  basics: BASICS,
  phrases: PHRASES,
  "phrasal-verbs": PHRASAL_VERBS,
  idioms: IDIOMS,
  "everyday-life": EVERYDAY,
  home: HOME,
  food: FOOD,
  health: HEALTH,
  people: PEOPLE,
  shopping: SHOPPING,
  nature: NATURE,
  city: CITY,
  leisure: LEISURE,
  society: SOCIETY,
  travel: TRAVEL,
  education: EDUCATION,
  relationships: RELATIONSHIPS,
  communication: COMMUNICATION,
  business: BUSINESS,
  finance: FINANCE,
  accounting: ACCOUNTING,
  taxation: TAXATION,
  technology: TECHNOLOGY,
};

/** The topic dictionary: words and phrases learners browse by theme, beyond what the lessons teach. */
export const LIBRARY_WORDS: [category: string, cefr: Cefr, word: Word][] = Object.entries(BY_CATEGORY).flatMap(([category, rows]) =>
  rows.map(([cefr, ...word]): [string, Cefr, Word] => [category, cefr, word]),
);
