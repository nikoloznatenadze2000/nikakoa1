import { Check, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, FilterLinks, PageHeader } from "@/components/ui";
import { levelFrom, levelLinks } from "@/lib/query";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "ფილმები" };

export default async function FilmsPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const level = levelFrom((await searchParams).level);
  const [clips, scores] = await Promise.all([db.filmClip.findMany({ where: { isPublished: true, cefr: level }, orderBy: [{ cefr: "asc" }, { order: "asc" }] }), bestScores(user.id, "FILM")]);
  return (
    <>
      <PageHeader title="ფილმები">უყურე მოკლე სცენას ინგლისური და ქართული სუბტიტრებით. სიტყვაზე შეხებით ნახავ თარგმანს.</PageHeader>
      <FilterLinks label="დონე" items={levelLinks("/films", level)} />
      {clips.length === 0 ? <div className="mt-6"><EmptyState title="ამ დონეზე სცენა ჯერ არ არის">აირჩიე სხვა დონე.</EmptyState></div> : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clips.map((c) => (
            <li key={c.id}>
              <Link href={`/films/${c.id}`} className="card block h-full overflow-hidden transition-colors hover:border-primary">
                <span className="relative block aspect-[2.35] bg-cloth">
                  {/* eslint-disable-next-line @next/next/no-img-element -- editors may link posters from any host */}
                  {c.posterUrl && <img src={c.posterUrl} alt="" className="size-full object-cover" />}
                  <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-saffron text-[#2b1a00]"><Play className="ml-0.5 size-6 fill-current" aria-hidden /></span></span>
                </span>
                <span className="block p-4">
                  <span className="mb-2 flex items-center gap-2"><Badge tone="primary">{c.cefr}</Badge>{scores.has(c.id) && <Badge tone="good"><Check className="size-4" aria-hidden />{scores.get(c.id)}%</Badge>}</span>
                  <span className="block text-lg font-bold">{c.titleKa}</span>
                  <span className="block text-muted" lang="en">{c.titleEn}</span>
                  <span className="mt-1 block text-sm text-muted" lang="en">{c.film}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
