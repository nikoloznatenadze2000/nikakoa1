import "server-only";
import { z } from "zod";
import { SKILL_KA } from "@/lib/labels";
import { askClaude } from "../ai/claude";
import type { CurrentUser } from "../auth/session";
import { db } from "../db";
import { notFound, unavailable } from "../errors";
import { consume, refund } from "./usage";

const schema = z.object({
  items: z
    .array(
      z.object({
        type: z.enum(["MULTIPLE_CHOICE", "FILL_BLANK", "CORRECT_MISTAKE"]),
        prompt: z.string().describe("English sentence. FILL_BLANK and MULTIPLE_CHOICE mark the gap with ___. CORRECT_MISTAKE contains exactly one mistake."),
        promptKa: z.string().describe("Georgian translation of the correct sentence"),
        correct: z.string().describe("The missing words, or for CORRECT_MISTAKE the whole corrected sentence"),
        wrong: z.array(z.string()).describe("Three clearly wrong options for MULTIPLE_CHOICE, empty otherwise"),
        explanationKa: z.string().describe("Why, in one or two Georgian sentences"),
      }),
    )
    .describe("Exactly six items"),
});

const INSTRUCTION = {
  MULTIPLE_CHOICE: "აირჩიე სწორი ვარიანტი",
  FILL_BLANK: "ჩაწერე გამოტოვებული სიტყვა",
  CORRECT_MISTAKE: "იპოვე შეცდომა და დაწერე წინადადება სწორად",
} as const;

/** Six fresh exercises built from the learner's own recent mistakes. */
export async function generatePractice(user: CurrentUser) {
  const mistakes = await db.userMistake.findMany({
    where: { userId: user.id },
    orderBy: { lastWrongAt: "desc" },
    take: 12,
    include: { question: { include: { answers: { where: { isCorrect: true }, take: 1 }, exercise: { select: { skill: true } } } } },
  });
  const summary = mistakes.map((m) => `- [${m.question.exercise.skill}] "${m.question.prompt}" → correct: "${m.question.answers[0]?.text ?? ""}"`).join("\n");

  await consume(user, "aiReview");
  try {
    const { items } = await askClaude({
      task: "practice",
      effort: "medium",
      schema,
      system: `You write exercises for Georgian-speaking learners of English at CEFR ${user.profile.currentLevel}. Each item has exactly one defensible answer. Target the patterns behind the learner's mistakes with new sentences; never repeat the originals. Write natural Georgian.`,
      messages: [{ role: "user", content: summary ? `My recent mistakes:\n${summary}` : "I have no recorded mistakes yet. Give me a balanced review for my level." }],
    });
    const usable = items.filter((i) => i.type !== "MULTIPLE_CHOICE" || i.wrong.length >= 2).slice(0, 6);
    if (usable.length === 0) throw unavailable("AI-მ სავარჯიშოები ვერ შექმნა. სცადე თავიდან.");
    await db.$transaction(async (tx) => {
      await tx.exercise.deleteMany({ where: { ownerId: user.id } });
      for (const [order, item] of usable.entries()) {
        await tx.exercise.create({
          data: {
            ownerId: user.id,
            order,
            type: item.type,
            skill: "GRAMMAR",
            instructionKa: INSTRUCTION[item.type],
            questions: {
              create: {
                prompt: item.prompt,
                promptKa: item.promptKa,
                explanationKa: item.explanationKa,
                answers: {
                  create: [item.correct, ...(item.type === "MULTIPLE_CHOICE" ? item.wrong : [])].map((text, i) => ({ text, isCorrect: i === 0, order: i })),
                },
              },
            },
          },
        });
      }
    });
  } catch (error) {
    await refund(user, "aiReview");
    throw error;
  }
}

/** A short coaching note for one finished test. Written once, then stored. */
export async function writeTestReport(user: CurrentUser, sessionId: string) {
  const result = await db.testResult.findFirst({ where: { sessionId, userId: user.id }, include: { session: { include: { attempts: { include: { question: { include: { answers: { where: { isCorrect: true }, take: 1 } } } } } } } } });
  if (!result) throw notFound("შედეგი ვერ მოიძებნა");
  if (result.reportKa) return { reportKa: result.reportKa };
  const wrong = result.session.attempts
    .filter((a) => !a.isCorrect && !a.skipped)
    .slice(0, 20)
    .map((a) => `- [${SKILL_KA[a.skill]}] "${a.question.prompt}" → "${a.question.answers[0]?.text ?? ""}"`)
    .join("\n");

  await consume(user, "aiReview");
  try {
    const { reportKa } = await askClaude({
      task: "test-report",
      effort: "low",
      schema: z.object({ reportKa: z.string().describe("Three to five sentences of plain Georgian text, no headings or lists") }),
      system: `You coach Georgian-speaking learners of English at CEFR ${user.profile.currentLevel}. From a test result, say what the learner already controls, which pattern caused most mistakes and why, and what to practise next. Address the learner informally in natural Georgian.`,
      messages: [{ role: "user", content: `Test: ${result.session.titleKa}\nScore: ${result.score}/100 (${result.correct} of ${result.total})\nMistakes:\n${wrong || "none"}` }],
    });
    await db.testResult.update({ where: { id: result.id }, data: { reportKa } });
    return { reportKa };
  } catch (error) {
    await refund(user, "aiReview");
    throw error;
  }
}
