import type { ExerciseType } from "@/generated/prisma/enums";

interface Draft {
  type: ExerciseType;
  passage: string | null;
  hasAudio: boolean;
  questions: { prompt: string; emoji: string | null; imageUrl: string | null; minWords: number | null; answers: { text: string; isCorrect: boolean }[] }[];
}

export interface TypeRule {
  /** What each question's prompt holds; null when the type has no prompt. */
  prompt: string | null;
  promptRequired?: boolean;
  /** "choice" needs wrong options, "accepted" lists every right wording, "one" is a single answer, "tiles" may add decoy words. */
  answers: "choice" | "accepted" | "one" | "tiles" | "mixed";
  audio?: "required" | "optional";
  passage?: "required" | "optional";
  minQuestions?: number;
  picture?: boolean;
  minWords?: boolean;
}

/** What each exercise type needs. The editor shows exactly these inputs and the server enforces them. */
export const TYPE_RULES: Record<ExerciseType, TypeRule> = {
  MULTIPLE_CHOICE: { prompt: "კითხვა ან წინადადება ___ ნიშნით", promptRequired: true, answers: "choice", passage: "optional" },
  FILL_BLANK: { prompt: "წინადადება, გამოტოვებული ადგილი: ___", promptRequired: true, answers: "mixed" },
  TRANSLATE_TO_TARGET: { prompt: "ქართული წინადადება", promptRequired: true, answers: "accepted" },
  TRANSLATE_TO_NATIVE: { prompt: "ინგლისური წინადადება", promptRequired: true, answers: "tiles" },
  MATCH_DEFINITION: { prompt: "სიტყვა", promptRequired: true, answers: "one", minQuestions: 2 },
  MATCH_PICTURE: { prompt: null, answers: "one", minQuestions: 2, picture: true },
  ORDER_WORDS: { prompt: null, answers: "tiles" },
  CORRECT_MISTAKE: { prompt: "წინადადება შეცდომით", promptRequired: true, answers: "accepted" },
  LISTEN_SELECT: { prompt: "კითხვა ჩანაწერზე", promptRequired: true, answers: "choice", audio: "required" },
  LISTEN_TYPE: { prompt: null, answers: "accepted", audio: "required" },
  READ_ANSWER: { prompt: "კითხვა ტექსტზე", promptRequired: true, answers: "choice", passage: "required" },
  COMPLETE_CONVERSATION: { prompt: "დიალოგი, გამოტოვებული ადგილი: ___", promptRequired: true, answers: "mixed", audio: "optional" },
  WRITE_PARAGRAPH: { prompt: "დავალება", promptRequired: true, answers: "one", minWords: true },
  PRONUNCIATION: { prompt: "სათქმელი წინადადება", promptRequired: true, answers: "one", audio: "optional" },
  SPEAKING_QUESTION: { prompt: "კითხვა", promptRequired: true, answers: "one", minWords: true },
};

/** The first thing that would break this exercise for a learner, or null when it is ready. */
export function exerciseProblem(draft: Draft): string | null {
  const rule = TYPE_RULES[draft.type];
  if (rule.audio === "required" && !draft.hasAudio) return "ამ ტიპს აუდიო სჭირდება.";
  if (rule.passage === "required" && !draft.passage) return "დაამატე ტექსტი, რომელზეც კითხვებია.";
  if (draft.questions.length < (rule.minQuestions ?? 1)) return `საჭიროა მინიმუმ ${rule.minQuestions ?? 1} კითხვა.`;
  for (const [i, q] of draft.questions.entries()) {
    const where = `კითხვა ${i + 1}: `;
    const right = q.answers.filter((a) => a.isCorrect);
    const wrong = q.answers.filter((a) => !a.isCorrect);
    if (rule.promptRequired && !q.prompt) return `${where}შეავსე ველი „${rule.prompt}“.`;
    if ((draft.type === "FILL_BLANK" || draft.type === "COMPLETE_CONVERSATION") && !q.prompt.includes("___")) return `${where}მონიშნე გამოტოვებული ადგილი სამი ქვედა ტირით: ___`;
    if (rule.picture && !q.emoji && !q.imageUrl) return `${where}დაამატე emoji ან სურათის ბმული.`;
    if (right.length === 0) return `${where}მიუთითე სწორი პასუხი.`;
    if (rule.answers === "choice" && wrong.length === 0) return `${where}დაამატე მინიმუმ ერთი არასწორი ვარიანტი.`;
    if (rule.answers === "choice" && right.length > 1) return `${where}სწორი ვარიანტი მხოლოდ ერთი უნდა იყოს.`;
    if (draft.type === "ORDER_WORDS" && right[0]!.text.split(/\s+/).length < 2) return `${where}წინადადებას მინიმუმ ორი სიტყვა სჭირდება.`;
    if (rule.answers !== "tiles" && new Set(q.answers.map((a) => a.text)).size !== q.answers.length) return `${where}ერთნაირი პასუხები გაქვს.`;
  }
  if (rule.minQuestions && new Set(draft.questions.map((q) => q.answers.find((a) => a.isCorrect)?.text)).size !== draft.questions.length) return "დასაკავშირებელ კითხვებს განსხვავებული პასუხები სჭირდება.";
  return null;
}
