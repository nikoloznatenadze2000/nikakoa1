import type { Metadata } from "next";
import { LibraryItem } from "@/components/library-item";
import { EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { LISTENING_KIND_KA } from "@/lib/labels";
import { PLANS } from "@/lib/plans";
import { levelFrom, levelLinks } from "@/lib/query";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "მოსმენა" };

export default async function ListeningPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const level = levelFrom((await searchParams).level);
  const [items, scores] = await Promise.all([
    db.listeningItem.findMany({ where: { isPublished: true, cefr: level }, orderBy: [{ cefr: "asc" }, { order: "asc" }] }),
    bestScores(user.id, "LISTENING"),
  ]);
  return (
    <>
      <PageHeader title="მოსმენა">მოუსმინე, უპასუხე კითხვებს და მერე ნახე ტრანსკრიპტი თარგმანით.</PageHeader>
      <FilterLinks label="დონე" items={levelLinks("/listening", level)} />
      {items.length === 0 ? <div className="mt-6"><EmptyState title="ამ დონეზე ჩანაწერი ჯერ არ არის">აირჩიე სხვა დონე.</EmptyState></div> : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {items.map((i) => (
            <li key={i.id}>
              <LibraryItem href={`/listening/${i.id}`} title={i.titleKa} subtitle={<span lang="en">{i.titleEn}</span>} badges={[i.cefr, LISTENING_KIND_KA[i.kind], i.accent === "GB" ? "ბრიტანული აქცენტი" : "ამერიკული აქცენტი"]} score={scores.get(i.id)} locked={i.isPremium && !PLANS[user.tier].premiumContent} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
