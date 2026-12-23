import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { RuleBoard } from "@/components/reading-rules/rule-board";
import { Badge, PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { ruleRecordings } from "@/server/services/reading-rules";
import { READING_RULES } from "../../../../../content/reading-rules";

export const metadata: Metadata = { title: "კითხვის წესები" };

export default async function ReadingRulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { profile } = await requireUser();
  const { slug } = await params;
  const index = READING_RULES.findIndex((t) => t.slug === slug);
  const topic = READING_RULES[index];
  if (!topic) notFound();
  const next = READING_RULES[index + 1];
  const { sounds, sentences, pairs } = topic;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/reading-rules" className="text-primary underline-offset-4 hover:underline">კითხვის წესები</Link>
        <div className="mt-3"><PageHeader title={topic.ka}>{topic.summary}</PageHeader></div>
        <div className="flex gap-2"><Badge tone="primary">{topic.cefr}</Badge><Badge>{profile.accent === "GB" ? "ბრიტანული" : "ამერიკული"} გამოთქმა</Badge></div>
      </div>
      <div className="card p-5 sm:p-7"><Markdown>{topic.intro}</Markdown></div>
      <RuleBoard key={slug} topic={{ sounds, sentences, pairs }} recordings={await ruleRecordings(topic, profile.accent)} />
      {next && <Link href={`/reading-rules/${next.slug}`} className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline">შემდეგი თემა: {next.ka} <ArrowRight className="size-5" aria-hidden /></Link>}
    </div>
  );
}
