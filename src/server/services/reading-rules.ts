import type { Accent } from "@/generated/prisma/enums";
import { ruleClip, ruleTexts, type RuleTopic } from "../../../content/reading-rules";
import { recordingUrls } from "./recordings";

export const ruleRecordings = (topic: Pick<RuleTopic, "sounds" | "sentences" | "pairs">, accent: Accent) =>
  recordingUrls(Object.fromEntries(ruleTexts(topic).map((text) => [text, ruleClip(text, accent)])));
