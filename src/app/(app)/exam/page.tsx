import { CalendarDays, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Notice, PageHeader, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { formatDateTime } from "@/lib/admin/labels";
import { daysBetween, formatDay, localDay } from "@/lib/dates";
import { requireUser } from "@/server/auth/session";
import { examScores, pastMocks } from "@/server/services/exam";
import { ESSAYS } from "../../../../content/essays";
import { EXAM_PAPERS, EXAM_POINTS } from "../../../../content/exam";

export const metadata: Metadata = { title: "ეროვნული გამოცდა" };

export default async function ExamPage() {
  const user = await requireUser();
  const [scores, mocks] = await Promise.all([examScores(user.id), pastMocks(user.id)]);
  const { examDay, timezone } = user.profile;
  const daysLeft = examDay ? daysBetween(localDay(timezone), examDay) : -1;
  return (
    <>
      <PageHeader title="ეროვნული გამოცდა">ინგლისურის ტესტი B1 დონისაა: 7 დავალება, {EXAM_POINTS} ქულა, 2 საათი და 30 წუთი. აქ თითო დავალებას ცალ-ცალკე ივარჯიშებ და ნახავ, რატომ არის პასუხი სწორი.</PageHeader>
      <Link href="/exam/calendar" className="card mb-8 flex items-center gap-4 p-4 transition-colors hover:border-primary">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink"><CalendarDays className="size-6" aria-hidden /></span>
        {examDay && daysLeft >= 0 ? (
          <span><span className="block text-[17px] font-bold">{daysLeft === 0 ? "გამოცდა დღეს არის" : `გამოცდამდე ${daysLeft} დღეა`}</span><span className="block text-[15px] text-muted">{formatDay(examDay)}. ნახე ამ კვირის გეგმა</span></span>
        ) : (
          <span><span className="block text-[17px] font-bold">მომზადების კალენდარი</span><span className="block text-[15px] text-muted">მიუთითე გამოცდის თარიღი და მიიღე გეგმა კვირების მიხედვით</span></span>
        )}
      </Link>
      {EXAM_PAPERS.map((paper) => {
        const best = scores[paper.id]!;
        const checked = paper.tasks.filter((t) => !t.essay).reduce((sum, t) => sum + t.points, 0);
        const total = Object.values(best).reduce((sum, s) => sum + s, 0);
        return (
          <Section key={paper.id} title={paper.titleKa} className="mb-8" action={<span className="font-medium text-muted tabular-nums">საუკეთესო: {total} / {checked}</span>}>
            <ProgressBar value={total} max={checked} label={`${paper.titleKa}, საუკეთესო შედეგი`} />
            <div className="cloth mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[14px] p-5">
              <div><h3 className="text-lg font-bold text-white">სრული საცდელი გამოცდა</h3><p className="mt-1">შვიდივე დავალება ერთად, 2 საათი და 30 წუთი. სჯობს, დავალებების ცალკე ნახვამდე სცადო.</p></div>
              <ButtonLink href={`/exam/${paper.id}/mock`} variant="saffron" size="lg">საცდელი გამოცდა</ButtonLink>
            </div>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {paper.tasks.map((t) => (
                <li key={t.n}>
                  <Link href={`/exam/${paper.id}/${t.n}`} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-lg font-bold text-primary">{t.n}</span>
                    <span className="min-w-0 flex-1"><span className="block text-[17px] font-bold">{t.titleKa}</span><span className="block text-[15px] text-muted">{t.points} ქულა</span></span>
                    {best[t.n] !== undefined && <Badge tone={best[t.n] === t.points ? "good" : "neutral"}>{best[t.n]} / {t.points}</Badge>}
                  </Link>
                </li>
              ))}
            </ol>
          </Section>
        );
      })}
      <Section title="ესეს ვარჯიში" className="mb-8">
        <Link href="/exam/essay" className="card flex items-center gap-4 p-4 transition-colors hover:border-primary">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><PenLine className="size-6" aria-hidden /></span>
          <span><span className="block text-[17px] font-bold">{ESSAYS.length} თემა ნიმუშებით</span><span className="block text-[15px] text-muted">ჯერ გეგმა, მერე 120-170 სიტყვა და ბოლოს თვითშეფასება</span></span>
        </Link>
      </Section>
      {mocks.length > 0 && (
        <Section title="ჩემი საცდელი გამოცდები" className="mb-8">
          <ul className="card divide-y divide-line px-5">
            {mocks.map((m) => <li key={m.id}><Link href={`/exam/mock/${m.id}`} className="flex min-h-13 items-center justify-between gap-3 py-2 hover:text-primary"><span>{formatDateTime(m.finishedAt!)}</span><strong className="tabular-nums">{m.score} / 54</strong></Link></li>)}
          </ul>
        </Section>
      )}
      <Notice>დავალებების ტიპები და ქულები აღებულია გამოცდების ეროვნული ცენტრის 2022-23 წლის კრებულიდან, ტექსტები კი ჩვენია. გამოცდამდე გადაამოწმე ცენტრის უახლესი კრებული. ესეს აქ ქულა არ ეწერება, ამიტომ ვარჯიშის ჯამი 54-ია.</Notice>
    </>
  );
}
