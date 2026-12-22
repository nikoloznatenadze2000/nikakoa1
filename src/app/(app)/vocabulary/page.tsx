import { Search } from "lucide-react";
import type { Metadata } from "next";
import { AddWordForm } from "@/components/vocabulary/add-word";
import { WordCard } from "@/components/vocabulary/word-card";
import { Checkbox, EmptyState, Input, PageHeader, Select } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { CEFR_ORDER } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { deckSummary, searchWords } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "ლექსიკა" };

export default async function VocabularyPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const query = await searchParams;
  const q = query.q?.trim().slice(0, 80) || undefined;
  const level = CEFR_ORDER.find((c) => c === query.level);
  const saved = query.saved === "on";
  const page = Math.max(1, Math.min(1000, Math.trunc(Number(query.page)) || 1));
  const [categories, summary, result] = await Promise.all([
    db.vocabularyCategory.findMany({ orderBy: { order: "asc" } }),
    deckSummary(user.id),
    searchWords(user, { q, category: query.category || undefined, level, saved, page }),
  ]);
  const link = (target: number) => `/vocabulary?${new URLSearchParams({ ...(q && { q }), ...(query.category && { category: query.category }), ...(level && { level }), ...(saved && { saved: "on" }), page: String(target) })}`;

  return (
    <div className="space-y-6">
      <PageHeader title="ლექსიკა">სიტყვები გაკვეთილებიდან და შენი პირადი ლექსიკონი ერთ ადგილას.</PageHeader>

      <section className="cloth flex flex-wrap items-center justify-between gap-5 rounded-[14px] p-6">
        <div>
          <h2 className="text-xl font-bold text-white">{summary.due > 0 ? `დღეს გასამეორებელია ${summary.due} სიტყვა` : "დღეს ყველაფერი გამეორებულია"}</h2>
          <p className="mt-1">სწავლობ {summary.learning}, ნასწავლია {summary.learned}, შენახულია {summary.saved}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {summary.due > 0 && <ButtonLink href="/vocabulary/review" variant="saffron">გამეორების დაწყება</ButtonLink>}
        </div>
      </section>

      <AddWordForm />

      <form className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto_auto]">
        <Input name="q" defaultValue={q} type="search" placeholder="მოძებნე სიტყვა ან თარგმანი" aria-label="ძებნა" />
        <Select name="category" defaultValue={query.category ?? ""} aria-label="კატეგორია"><option value="">ყველა თემა</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.titleKa}</option>)}</Select>
        <Select name="level" defaultValue={level ?? ""} aria-label="დონე"><option value="">ყველა დონე</option>{CEFR_ORDER.map((c) => <option key={c}>{c}</option>)}</Select>
        <Checkbox name="saved" defaultChecked={saved} label="მხოლოდ შენახული" />
        <Button type="submit"><Search className="size-5" aria-hidden />ძებნა</Button>
      </form>

      <p className="text-muted">ნაპოვნია {result.total} სიტყვა</p>
      {result.words.length === 0 ? (
        <EmptyState title="სიტყვა ვერ მოიძებნა" action={<ButtonLink href="/vocabulary" variant="secondary">ფილტრების გასუფთავება</ButtonLink>}>{saved ? "სიტყვის შესანახად დააჭირე სანიშნეს მის ბარათზე." : "სცადე სხვა სიტყვა ან მოხსენი ფილტრი."}</EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{result.words.map((w) => <li key={w.id}><WordCard word={w} /></li>)}</ul>
      )}
      {result.pages > 1 && (
        <nav aria-label="გვერდები" className="flex items-center justify-center gap-4">
          {page > 1 && <ButtonLink href={link(page - 1)} variant="secondary">წინა</ButtonLink>}
          <span className="tabular-nums">{page} / {result.pages}</span>
          {page < result.pages && <ButtonLink href={link(page + 1)} variant="secondary">შემდეგი</ButtonLink>}
        </nav>
      )}
    </div>
  );
}
