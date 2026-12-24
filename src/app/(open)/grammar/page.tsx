import type { Metadata } from "next";
import { LibraryItem } from "@/components/library-item";
import { EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { topicName } from "@/lib/grammar";
import { PLANS } from "@/lib/plans";
import { levelFrom, levelLinks } from "@/lib/query";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { bestScores } from "@/server/services/scores";
import { openPage } from "@/server/site";

export function generateMetadata(): Metadata {
  return openPage({ title: "ინგლისური გრამატიკა ქართულად", description: "ინგლისური გრამატიკის თემები ქართული ახსნით: დროები, არტიკლები, წინდებულები, მოდალური ზმნები, მაგალითები და ხშირი შეცდომები.", path: "/grammar" });
}

export default async function GrammarPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await getCurrentUser();
  const level = levelFrom((await searchParams).level);
  const [topics, scores] = await Promise.all([
    db.grammarTopic.findMany({ where: { isPublished: true, cefr: level }, orderBy: { order: "asc" } }),
    user ? bestScores(user.id, "GRAMMAR_TEST") : new Map<string, number>(),
  ]);
  return (
    <>
      <PageHeader title="გრამატიკა">ახსნა ქართულად, მაგალითები, სავარჯიშოები და მოკლე ტესტი თითოეულ თემაზე.</PageHeader>
      <FilterLinks label="დონე" items={levelLinks("/grammar", level)} />
      {topics.length === 0 ? <div className="mt-6"><EmptyState title="ამ დონეზე თემა ჯერ არ არის">აირჩიე სხვა დონე.</EmptyState></div> : (
        <ol className="mt-6 grid gap-3 md:grid-cols-2">
          {topics.map((t) => <li key={t.id}><LibraryItem href={`/grammar/${t.slug}`} title={topicName(t)} subtitle={t.summaryKa} badges={[t.cefr]} score={scores.get(t.id)} locked={t.isPremium && !PLANS[user?.tier ?? "FREE"].premiumContent} /></li>)}
        </ol>
      )}
    </>
  );
}
