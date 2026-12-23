import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ExercisePlayer } from "@/components/player/exercise-player";
import { requireUser } from "@/server/auth/session";
import { startInput } from "@/server/services/learning";

export const metadata: Metadata = { title: "სავარჯიშო" };

type Kind = (typeof startInput)["shape"]["kind"]["options"][number];

const EXIT: Record<Kind, (ref: string) => string> = {
  LESSON: () => "/learn",
  LESSON_TEST: (ref) => `/learn/lesson/${ref}`,
  GRAMMAR_PRACTICE: () => "/grammar",
  GRAMMAR_TEST: () => "/grammar",
  LISTENING: (ref) => `/listening/${ref}`,
  READING: (ref) => `/reading/${ref}`,
  ASSESSMENT: () => "/tests",
  DAILY_QUIZ: () => "/tests",
  MISTAKES: () => "/practice",
  AI_PRACTICE: () => "/tests",
  FILM: (ref) => `/films/${ref}`,
};

export default async function PlayPage({ searchParams }: { searchParams: Promise<{ kind?: string; ref?: string }> }) {
  await requireUser();
  const query = await searchParams;
  const input = startInput.safeParse({ kind: query.kind, refId: query.ref });
  if (!input.success) redirect("/learn");
  const { kind, refId } = input.data;
  return <ExercisePlayer key={`${kind}:${refId}`} kind={kind} refId={refId} exitHref={EXIT[kind](encodeURIComponent(refId ?? ""))} />;
}
