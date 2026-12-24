import { ADVANCED_TOPICS } from "./advanced";
import { GEORGIAN_TOPICS } from "./georgian";
import { TENSE_TOPICS } from "./tenses";
import { WORD_TOPICS } from "./words";

/** New topics go last: the order is stored when a topic first reaches the database. */
export const GRAMMAR = [...WORD_TOPICS, ...TENSE_TOPICS, ...ADVANCED_TOPICS, ...GEORGIAN_TOPICS];
