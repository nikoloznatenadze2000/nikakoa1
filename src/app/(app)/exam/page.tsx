import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Notice, PageHeader, ProgressBar, Section } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { examScores } from "@/server/services/exam";
import { EXAM_PAPERS, EXAM_POINTS } from "../../../../content/exam";

export const metadata: Metadata = { title: "ეროვნული გამოცდა" };

export default async function ExamPage() {
  const user = await requireUser();
  const scores = await examScores(user.id);
  return (
    <>
      <PageHeader title="ეროვნული გამოცდა">ინგლისურის ტესტი B1 დონისაა: 7 დავალება, {EXAM_POINTS} ქულა, 2 საათი და 30 წუთი. აქ თითო დავალებას ცალ-ცალკე ივარჯიშებ და ნახავ, რატომ არის პასუხი სწორი.</PageHeader>
      {EXAM_PAPERS.map((paper) => {
        const best = scores[paper.id]!;
        const checked = paper.tasks.filter((t) => !t.essay).reduce((sum, t) => sum + t.points, 0);
        const total = Object.values(best).reduce((sum, s) => sum + s, 0);
        return (
          <Section key={paper.id} title={paper.titleKa} className="mb-8" action={<span className="font-medium text-muted tabular-nums">საუკეთესო: {total} / {checked}</span>}>
            <ProgressBar value={total} max={checked} label={`${paper.titleKa}, საუკეთესო შედეგი`} />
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
      <Notice>დავალებების ტიპები და ქულები აღებულია გამოცდების ეროვნული ცენტრის 2022-23 წლის კრებულიდან, ტექსტები კი ჩვენია. გამოცდამდე გადაამოწმე ცენტრის უახლესი კრებული. ესეს აქ ქულა არ ეწერება, ამიტომ ვარჯიშის ჯამი 54-ია.</Notice>
    </>
  );
}
