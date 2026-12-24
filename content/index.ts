import type { Accent, Cefr } from "../src/generated/prisma/enums";
import { A1 } from "./a1";
import { A2 } from "./a2";
import { clip, listeningClip, otherAccentClip, type Clip } from "./audio";
import { B1 } from "./b1";
import { B2 } from "./b2";
import { buildLessons, buildLevelExam, buildUnitExam, buildVocabularyTest, buildWritingTest, type AssessmentSeed } from "./build";
import { C1 } from "./c1";
import { C2 } from "./c2";
import { LISTENING } from "./listening";
import { READING_RULES, ruleClip, ruleTexts } from "./reading-rules";
import { EXAM_PAPERS, examClip } from "./exam";
import { HARD_SOUNDS } from "./hard-sounds";
import { SCENES, sceneClips } from "./scenes";
import type { Word } from "./types";
import { TOPIC_WORDS } from "./vocabulary";

const LEVEL_UNITS: { cefr: Cefr; units: typeof A1 }[] = [
  { cefr: "A1", units: A1 },
  { cefr: "A2", units: A2 },
  { cefr: "B1", units: B1 },
  { cefr: "B2", units: B2 },
  { cefr: "C1", units: C1 },
  { cefr: "C2", units: C2 },
];

/** Levels with material for all ten units. The rest appear on the path as "in preparation". */
export const FULL_LEVELS = LEVEL_UNITS.filter((l) => l.units.length === 10);

/** Odd units speak American English, even units British. */
export const unitAccent = (index: number): Accent => (index % 2 === 0 ? "US" : "GB");

/** From B1 on a sentence can be translated in many ways, so the learner sees how the expected one begins. */
const needsGuide = (cefr: Cefr) => cefr !== "A1" && cefr !== "A2";

export const BUILT = FULL_LEVELS.map(({ cefr, units }) => ({
  cefr,
  units: units.map((unit, i) => {
    const guided = needsGuide(cefr);
    const seed = LEVEL_UNITS.findIndex((l) => l.cefr === cefr) * 100 + i + 1;
    return { unit, lessons: buildLessons(unit, seed, unitAccent(i), guided), exam: buildUnitExam(unit, seed, unitAccent(i), guided) };
  }),
  exam: buildLevelExam(cefr, units, needsGuide(cefr)),
}));

export const DICTIONARY: { category: string; cefr: Cefr; word: Word }[] = [
  ...FULL_LEVELS.flatMap(({ cefr, units }) => units.flatMap((u) => u.words.map((word) => ({ category: u.category, cefr, word })))),
  ...TOPIC_WORDS.map(([category, cefr, word]) => ({ category, cefr, word })),
];

const beginner = DICTIONARY.filter((d) => d.cefr === "A1" || d.cefr === "A2").map((d) => d.word);
const professional = TOPIC_WORDS.filter(([c]) => ["accounting", "taxation", "finance", "business"].includes(c)).map(([, , w]) => w);

export const SKILL_TESTS: AssessmentSeed[] = [
  buildVocabularyTest("ლექსიკის ტესტი: A1-A2", beginner, 701),
  buildVocabularyTest("ლექსიკის ტესტი: ბიზნესი და ფინანსები", professional, 702),
  buildWritingTest("წერის შეფასება: A2", [
    { en: "Write to a friend about your new flat. How big is it? What do you like about it?", ka: "მისწერე მეგობარს ახალ ბინაზე. რა ზომისაა და რა მოგწონს?", min: 40, sample: "Hi Nia, I have a new flat! It is small, but it is near the park. There are two rooms and a sunny kitchen. I like the kitchen best because I can see the mountains from the window. The street is quiet and my office is ten minutes away. Come and visit me on Saturday!" },
    { en: "Describe a journey you remember well. Where did you go and what happened?", ka: "აღწერე მოგზაურობა, რომელიც კარგად გახსოვს. სად წახვედი და რა მოხდა?", min: 50, sample: "Two years ago I went to Svaneti with my brother. We drove for eight hours and arrived late in the evening. The next morning it was snowing, although it was May. We couldn't walk to the glacier, so we stayed in the house and an old woman taught us to make kubdari. It wasn't our plan, but it was the best day of the trip." },
  ]),
  buildWritingTest("წერის შეფასება: B1-B2", [
    { en: "Write an email to your manager. Ask to work from home two days a week and give two good reasons.", ka: "მისწერე ხელმძღვანელს. სთხოვე კვირაში ორი დღე სახლიდან მუშაობა და მოიყვანე ორი დამაჯერებელი მიზეზი.", min: 80, sample: "Dear Ms Lomidze, I am writing to ask whether I could work from home on Tuesdays and Thursdays. First, most of my tasks on those days are reports, which need quiet and concentration. Second, I spend almost two hours a day travelling, and I would gladly use part of that time to finish work earlier. I would still be available by phone and would come to the office for any important meeting. Perhaps we could try it for one month and then discuss the results. Thank you for considering my request. Kind regards, Giorgi" },
    { en: "Some people believe that every student should learn to manage money at school. Do you agree? Explain your view.", ka: "ზოგი ფიქრობს, რომ ფულის მართვა ყველა მოსწავლემ სკოლაში უნდა ისწავლოს. ეთანხმები? ახსენი შენი აზრი.", min: 120, sample: "I agree that schools should teach students how to manage money. Many young people leave school able to solve equations but unable to read a loan contract, and mistakes made at nineteen can take years to repair. A few lessons on budgets, interest and taxes would cost very little and help everybody. Some people argue that this is the family's responsibility. However, parents who struggle with money themselves can hardly teach it, so leaving it to the family makes inequality worse. Others say the timetable is already full. That is true, but the subject does not need a separate class: percentages could be taught with real bank offers instead of imaginary apples. In short, school prepares us for life, and life includes bills." },
  ]),
];

export const wordClips = (word: Word) => ({ us: clip(word[0], "US"), gb: clip(word[0], "GB") });
export { listeningClip, otherAccentClip };

/** Every recording the app ships with, once each. */
export function allClips(): Clip[] {
  const clips = [
    ...DICTIONARY.flatMap(({ word }) => Object.values(wordClips(word))),
    ...BUILT.flatMap((l) => [...l.units.flatMap((u) => [...u.lessons.flat(), ...u.exam.exercises]), ...l.exam.exercises]).flatMap((e) => (e.audio ? [e.audio] : [])),
    ...LISTENING.map(listeningClip),
    ...EXAM_PAPERS.flatMap((p) => p.tasks.flatMap((t) => examClip(t) ?? [])),
    ...LISTENING.flatMap((item) => otherAccentClip(item) ?? []),
    ...SCENES.flatMap((scene) => (["US", "GB"] as const).flatMap((accent) => Object.values(sceneClips(scene, accent)))),
    ...[...READING_RULES, ...HARD_SOUNDS].flatMap(ruleTexts).flatMap((text) => [ruleClip(text, "US"), ruleClip(text, "GB")]),
  ];
  return [...new Map(clips.map((c) => [c.key, c])).values()];
}
