import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SayButton } from "@/components/audio/say-button";
import { Markdown } from "@/components/markdown";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { PLANS } from "@/lib/plans";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "გრამატიკა" };

export default async function GrammarTopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const topic = await db.grammarTopic.findFirst({
    where: { slug: (await params).slug, isPublished: true },
    include: { examples: { orderBy: { order: "asc" } }, mistakes: { orderBy: { order: "asc" } }, exercises: { select: { purpose: true } } },
  });
  if (!topic) notFound();
  const locked = topic.isPremium && !PLANS[user.tier].premiumContent;
  const testScore = (await bestScores(user.id, "GRAMMAR_TEST")).get(topic.id);
  const next = await db.grammarTopic.findFirst({ where: { order: { gt: topic.order }, isPublished: true }, orderBy: { order: "asc" } });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/grammar" className="text-primary underline-offset-4 hover:underline">გრამატიკა</Link>
        <div className="mt-3"><PageHeader title={topic.titleKa}><span lang="en">{topic.titleEn}</span></PageHeader></div>
        <div className="flex gap-2"><Badge tone="primary">{topic.cefr}</Badge>{testScore !== undefined && <Badge tone="good">ტესტი {testScore}%</Badge>}</div>
      </div>
      {locked ? (
        <><p className="text-lg">{topic.summaryKa}</p><Notice tone="saffron">სრული ახსნა და სავარჯიშოები პრემიუმ გეგმაშია. <Link href="/settings#plan" className="font-semibold underline">ნახე გეგმები</Link></Notice></>
      ) : (
        <>
          <div className="card p-5 sm:p-7"><Markdown>{topic.explanationKa}</Markdown></div>
          <Section title="მაგალითები">
            <ul className="card divide-y divide-line">
              {topic.examples.map((e) => <li key={e.id} className="flex items-center gap-2 p-4"><SayButton text={e.en} /><p><span lang="en" className="font-medium">{e.en}</span><span className="block text-muted">{e.ka}</span></p></li>)}
            </ul>
          </Section>
          <Section title="ხშირი შეცდომები">
            <ul className="space-y-3">
              {topic.mistakes.map((m) => (
                <li key={m.id} className="card p-4">
                  <p lang="en" className="text-bad"><span className="sr-only">არასწორი: </span><s>{m.wrong}</s></p>
                  <p lang="en" className="font-semibold text-good"><span className="sr-only">სწორი: </span>{m.right}</p>
                  <p className="mt-1 text-muted">{m.whyKa}</p>
                </li>
              ))}
            </ul>
          </Section>
          <div className="flex flex-wrap gap-3">
            {topic.exercises.some((e) => e.purpose === "PRACTICE") && <ButtonLink size="lg" href={`/play?kind=GRAMMAR_PRACTICE&ref=${topic.id}`}>სავარჯიშოები</ButtonLink>}
            {topic.exercises.some((e) => e.purpose === "TEST") && <ButtonLink size="lg" variant="secondary" href={`/play?kind=GRAMMAR_TEST&ref=${topic.id}`}>მოკლე ტესტი</ButtonLink>}
          </div>
        </>
      )}
      {next && <Link href={`/grammar/${next.slug}`} className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">შემდეგი თემა: {next.titleKa} <ArrowRight className="size-5" aria-hidden /></Link>}
    </div>
  );
}
