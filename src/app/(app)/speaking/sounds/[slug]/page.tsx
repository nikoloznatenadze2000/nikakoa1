import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { RuleBoard } from "@/components/reading-rules/rule-board";
import { RepeatPractice } from "@/components/speaking/repeat-practice";
import { Badge, PageHeader, Section } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { ruleRecordings } from "@/server/services/reading-rules";
import { HARD_SOUNDS } from "../../../../../../content/hard-sounds";

export const metadata: Metadata = { title: "რთული ბგერები" };

export default async function HardSoundPage({ params }: { params: Promise<{ slug: string }> }) {
  const { profile } = await requireUser();
  const { slug } = await params;
  const index = HARD_SOUNDS.findIndex((t) => t.slug === slug);
  const topic = HARD_SOUNDS[index];
  if (!topic) notFound();
  const next = HARD_SOUNDS[index + 1];
  const { sounds, sentences, pairs } = topic;
  const recordings = await ruleRecordings(topic, profile.accent);
  const toRepeat = sentences.flatMap(([marked, ka]) => {
    const text = marked.replace(/[[\]]/g, "");
    return recordings[text] ? [{ id: text, text, ka, audioUrl: recordings[text] }] : [];
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/speaking/sounds" className="text-primary underline-offset-4 hover:underline">რთული ბგერები</Link>
        <div className="mt-3"><PageHeader title={topic.ka}>{topic.summary}</PageHeader></div>
        <div className="flex gap-2"><Badge tone="primary">{topic.cefr}</Badge><Badge>{profile.accent === "GB" ? "ბრიტანული" : "ამერიკული"} გამოთქმა</Badge></div>
      </div>
      <div className="card p-5 sm:p-7"><Markdown>{topic.intro}</Markdown></div>
      <RuleBoard key={slug} topic={{ sounds, sentences, pairs }} recordings={recordings} />
      {toRepeat.length > 0 && (
        <Section title="ახლა თქვი შენც">
          <p className="mb-3 text-muted">ჩაწერე შენი ხმა და შეადარე ნიმუშს. ჩანაწერი მხოლოდ შენს მოწყობილობაზე რჩება.</p>
          <RepeatPractice key={slug} sentences={toRepeat} />
        </Section>
      )}
      {next && <Link href={`/speaking/sounds/${next.slug}`} className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">შემდეგი: {next.ka} <ArrowRight className="size-5" aria-hidden /></Link>}
    </div>
  );
}
