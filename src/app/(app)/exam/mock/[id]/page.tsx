import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EssayText } from "@/components/exam/essay-text";
import { TaskFields } from "@/components/exam/task-fields";
import { PageHeader, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { countWords } from "@/lib/grading";
import { requireUser } from "@/server/auth/session";
import { mockResult } from "@/server/services/exam";

export const metadata: Metadata = { title: "საცდელი გამოცდის შედეგი" };

export default async function MockResultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const result = await mockResult(user.id, (await params).id);
  if (!result) notFound();
  const { paper, score, minutes, tasks, essay } = result;
  const checked = tasks.reduce((sum, t) => sum + t.check.points, 0);
  const weakest = [...tasks].sort((a, b) => a.check.score / a.check.points - b.check.score / b.check.points)[0]!;
  const task = paper.tasks.find((t) => t.essay)!.essay!;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/exam" className="text-primary underline-offset-4 hover:underline">ეროვნული გამოცდა</Link>
        <div className="mt-3"><PageHeader title={`შედეგი: ${score} / ${checked}`}>{paper.titleKa}, დახარჯული დრო {Math.floor(minutes / 60) > 0 ? `${Math.floor(minutes / 60)} სთ ` : ""}{minutes % 60} წთ. ესეს 16 ქულა ამ ჯამში არ შედის, რადგან მას ადამიანი აფასებს.</PageHeader></div>
        {weakest.check.score < weakest.check.points && <ButtonLink href={`/exam/${paper.id}/${weakest.view.n}`}>ივარჯიშე: {weakest.view.titleKa}</ButtonLink>}
      </div>
      <Section title="დავალებები">
        <div className="space-y-3">
          {tasks.map(({ view, answers, check }) => (
            <details key={view.n} className="card group">
              <summary className="cursor-pointer p-4 sm:p-5">
                <span className="inline-flex w-[calc(100%-1.5rem)] items-center justify-between gap-3 align-middle"><span className="font-bold">{view.n}. {view.titleKa}</span><span className="shrink-0 font-semibold tabular-nums">{check.score} / {check.points}</span></span>
                <span className="mt-3 block"><ProgressBar value={check.score} max={check.points} tone={check.score === check.points ? "good" : "primary"} label={view.titleKa} /></span>
              </summary>
              <div className="border-t border-line p-4 sm:p-5"><TaskFields view={view} answers={answers} result={check} /></div>
            </details>
          ))}
        </div>
      </Section>
      <Section title={`შენი ესე, ${countWords(essay)} სიტყვა`}>
        <p lang="en" className="mb-3 font-medium">{task.topic}</p>
        {essay.trim() ? <EssayText text={essay} /> : <p className="text-muted">ესე არ დაგიწერია.</p>}
      </Section>
      <Section title="ესეს ნიმუში"><EssayText text={task.sample} /></Section>
    </div>
  );
}
