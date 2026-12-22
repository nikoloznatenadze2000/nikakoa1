import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, PageHeader, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { EvaluateWriting } from "@/components/writing/evaluate";
import { WRITING_KIND_KA } from "@/lib/labels";
import { WRITING_CRITERIA, WRITING_CRITERIA_KA, type WritingFeedback } from "@/lib/writing";
import { aiEnabled } from "@/server/ai/claude";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "წერის შედეგი" };

export default async function WritingResultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const submission = await db.writingSubmission.findFirst({ where: { id: (await params).id, userId: user.id }, include: { prompt: true } });
  if (!submission) notFound();
  const feedback = submission.feedback as unknown as WritingFeedback | null;
  const text = "whitespace-pre-line leading-relaxed";
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/writing" className="text-primary underline-offset-4 hover:underline">წერა</Link>
        <div className="mt-3"><PageHeader title={submission.prompt?.titleKa ?? WRITING_KIND_KA[submission.kind]} /></div>
      </div>
      {feedback && submission.score !== null ? (
        <>
          <section className="cloth rounded-[14px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-5"><p className="text-5xl font-bold text-white tabular-nums">{submission.score}%</p><Badge tone="saffron">{submission.cefr} დონე</Badge></div>
            <p className="mt-4 leading-relaxed">{feedback.summaryKa}</p><p className="mt-2 leading-relaxed">{feedback.levelKa}</p>
          </section>
          <Section title="კრიტერიუმები"><ul className="card grid gap-4 p-5 sm:grid-cols-2">{WRITING_CRITERIA.map((c) => <li key={c}><div className="mb-1.5 flex justify-between"><span>{WRITING_CRITERIA_KA[c]}</span><span className="font-semibold tabular-nums">{feedback.scores[c]}</span></div><ProgressBar value={feedback.scores[c]} label={WRITING_CRITERIA_KA[c]} /></li>)}</ul></Section>
          {feedback.errors.length > 0 && <Section title="შეცდომები და ახსნა"><ul className="space-y-3">{feedback.errors.map((e, i) => <li key={i} className="card p-4"><p lang="en" className="text-bad"><s>{e.original}</s></p><p lang="en" className="font-semibold text-good">{e.corrected}</p><p className="mt-1 text-muted">{e.explanationKa}</p></li>)}</ul></Section>}
          <Section title="შესწორებული ვერსია"><p lang="en" className={`card p-5 ${text}`}>{feedback.corrected}</p></Section>
          <Section title="უფრო ბუნებრივი ვერსია"><p lang="en" className={`card p-5 ${text}`}>{feedback.improved}</p></Section>
          {feedback.tipsKa.length > 0 && <Section title="რჩევები"><ul className="card list-disc space-y-2 p-5 pl-9">{feedback.tipsKa.map((t) => <li key={t}>{t}</li>)}</ul></Section>}
        </>
      ) : aiEnabled() ? <EvaluateWriting id={submission.id} /> : <Notice tone="saffron">ტექსტი შენახულია. შეფასებას აქ მიიღებ, როცა AI ჩაირთვება.</Notice>}
      <Section title="შენი ტექსტი"><p lang="en" className={`card p-5 ${text}`}>{submission.text}</p></Section>
      {submission.promptId && <ButtonLink href={`/writing/${submission.promptId}`} variant="secondary">დაწერე ხელახლა</ButtonLink>}
    </div>
  );
}
