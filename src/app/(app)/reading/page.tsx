import type { Metadata } from "next";
import { LibraryItem } from "@/components/library-item";
import { EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { countWords } from "@/lib/grading";
import { READING_KIND_KA } from "@/lib/labels";
import { levelFrom, levelLinks } from "@/lib/query";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "კითხვა" };

export default async function ReadingPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const level = levelFrom((await searchParams).level);
  const [texts, scores] = await Promise.all([
    db.readingText.findMany({ where: { isPublished: true, cefr: level }, orderBy: [{ cefr: "asc" }, { order: "asc" }] }),
    bestScores(user.id, "READING"),
  ]);
  return (
    <>
      <PageHeader title="კითხვა">შეეხე ნებისმიერ სიტყვას თარგმანისთვის და შეამოწმე, რამდენად კარგად გაიგე ტექსტი.</PageHeader>
      <FilterLinks label="დონე" items={levelLinks("/reading", level)} />
      {texts.length === 0 ? <div className="mt-6"><EmptyState title="ამ დონეზე ტექსტი ჯერ არ არის">აირჩიე სხვა დონე.</EmptyState></div> : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {texts.map((t) => <li key={t.id}><LibraryItem href={`/reading/${t.id}`} title={t.titleKa} subtitle={<span lang="en">{t.titleEn}</span>} badges={[t.cefr, READING_KIND_KA[t.kind], `${countWords(t.body)} სიტყვა`]} score={scores.get(t.id)} /></li>)}
        </ul>
      )}
    </>
  );
}
