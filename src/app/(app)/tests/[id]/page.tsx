import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { formatDay } from "@/lib/dates";
import { ASSESSMENT_KIND_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getLearningPath } from "@/server/services/path";

export const metadata: Metadata = { title: "ტესტი" };

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const test = await db.assessment.findFirst({ where: { id, isPublished: true }, include: { exercises: { include: { exercise: { include: { _count: { select: { questions: true } } } } } }, results: { where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 } } });
  if (!test) notFound();
  const path = await getLearningPath(user);
  const exam = (path?.levels ?? []).flatMap((l) => [l.exam, ...l.units.map((u) => u.exam)]).find((e) => e?.id === id);
  const locked = exam ? !exam.unlocked && !exam.passed : test.kind === "UNIT_EXAM" || test.kind === "LEVEL_EXAM";
  const questions = test.exercises.reduce((sum, e) => sum + e.exercise._count.questions, 0);
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div><Link href="/tests" className="text-primary underline-offset-4 hover:underline">ტესტები</Link><div className="mt-3"><PageHeader title={test.titleKa}>{test.descriptionKa || ASSESSMENT_KIND_KA[test.kind]}</PageHeader></div></div>
      <dl className="card grid grid-cols-3 divide-x divide-line text-center">
        {[["კითხვა", questions], ["წუთი", test.minutes], ["საჭიროა", `${test.passScore}%`]].map(([label, value]) => <div key={label} className="flex min-w-0 flex-col-reverse justify-end px-2 py-4 sm:px-4"><dt className="text-sm text-muted">{label}</dt><dd className="text-2xl font-bold tabular-nums">{value}</dd></div>)}
      </dl>
      <p className="text-muted">სწორ პასუხებსა და ახსნებს ტესტის დასრულების შემდეგ ნახავ. თუ დრო ამოიწურა, უპასუხოდ დარჩენილი კითხვა ნულ ქულად ჩაითვლება.</p>
      {locked ? <Notice tone="saffron">გამოცდა გაიხსნება ყველა საჭირო გაკვეთილის დასრულების შემდეგ.</Notice> : <ButtonLink size="lg" href={`/play?kind=ASSESSMENT&ref=${id}`}>დაიწყე ტესტი</ButtonLink>}
      {test.results.length > 0 && <Section title="შენი მცდელობები"><ul className="card divide-y divide-line">{test.results.map((r) => <li key={r.id}><Link href={`/results/${r.sessionId}`} className="flex justify-between p-4 hover:bg-primary-soft">{formatDay(r.createdAt)}<Badge tone={r.passed ? "good" : "bad"}>{r.score}%</Badge></Link></li>)}</ul></Section>}
    </div>
  );
}
