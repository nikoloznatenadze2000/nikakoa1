import type { Metadata } from "next";
import Link from "next/link";
import { LibraryItem } from "@/components/library-item";
import { Badge, EmptyState, FilterLinks, Notice, PageHeader, Section } from "@/components/ui";
import { formatDay } from "@/lib/dates";
import { WRITING_KIND_KA } from "@/lib/labels";
import { levelFrom, levelLinks } from "@/lib/query";
import { aiEnabled } from "@/server/ai/claude";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "წერა" };

export default async function WritingPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const level = levelFrom((await searchParams).level);
  const [prompts, submissions] = await Promise.all([
    db.writingPrompt.findMany({ where: { isPublished: true, cefr: level }, orderBy: [{ cefr: "asc" }, { order: "asc" }] }),
    db.writingSubmission.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10, include: { prompt: true } }),
  ]);
  const best = new Map<string, number>();
  for (const s of submissions) if (s.promptId && s.score !== null) best.set(s.promptId, Math.max(best.get(s.promptId) ?? 0, s.score));
  return (
    <div className="space-y-6">
      <PageHeader title="წერა">დაწერე ტექსტი და მიიღე შესწორებული ვერსია, ახსნა ქართულად და ქულა.</PageHeader>
      {!aiEnabled() && <Notice tone="saffron">AI შეფასება ჯერ არ არის ჩართული. ტექსტის დაწერა და შენახვა შეგიძლია, შეფასებას კი მოგვიანებით მიიღებ.</Notice>}
      <FilterLinks label="დონე" items={levelLinks("/writing", level)} />
      {prompts.length === 0 ? <EmptyState title="ამ დონეზე დავალება ჯერ არ არის">აირჩიე სხვა დონე.</EmptyState> : (
        <ul className="grid gap-3 md:grid-cols-2">{prompts.map((p) => <li key={p.id}><LibraryItem href={`/writing/${p.id}`} title={p.titleKa} subtitle={p.promptKa} badges={[p.cefr, WRITING_KIND_KA[p.kind], `${p.minWords}-${p.maxWords} სიტყვა`]} score={best.get(p.id)} /></li>)}</ul>
      )}
      {submissions.length > 0 && (
        <Section title="ჩემი ნაშრომები">
          <ul className="card divide-y divide-line">
            {submissions.map((s) => (
              <li key={s.id}><Link href={`/writing/result/${s.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-primary-soft"><span><span className="font-medium">{s.prompt?.titleKa ?? WRITING_KIND_KA[s.kind]}</span><span className="block text-sm text-muted">{formatDay(s.createdAt)}, {s.wordCount} სიტყვა</span></span>{s.score === null ? <Badge tone="saffron">შეუფასებელი</Badge> : <Badge tone="good">{s.score}%</Badge>}</Link></li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
