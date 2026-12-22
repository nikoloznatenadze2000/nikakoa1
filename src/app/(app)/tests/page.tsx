import type { Metadata } from "next";
import Link from "next/link";
import { AiPracticeCard } from "@/components/tests/ai-practice-card";
import { Badge, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { formatDay } from "@/lib/dates";
import { ASSESSMENT_KIND_KA } from "@/lib/labels";
import { aiEnabled } from "@/server/ai/claude";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { getLearningPath } from "@/server/services/path";

export const metadata: Metadata = { title: "ტესტები" };

export default async function TestsPage() {
  const user = await requireUser();
  const [skillTests, results, path, mistakes] = await Promise.all([
    db.assessment.findMany({ where: { isPublished: true, kind: { notIn: ["UNIT_EXAM", "LEVEL_EXAM"] } }, include: { level: true, _count: { select: { exercises: true } }, results: { where: { userId: user.id }, orderBy: { score: "desc" }, take: 1 } }, orderBy: [{ kind: "asc" }, { titleKa: "asc" }] }),
    db.testResult.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8, include: { session: { select: { titleKa: true } } } }),
    getLearningPath(user),
    db.userMistake.count({ where: { userId: user.id, resolvedAt: null } }),
  ]);
  const exams = (path?.levels ?? []).filter((l) => l.exam && l.total > 0);
  const row = "flex flex-wrap items-center justify-between gap-3 p-4";
  return (
    <div className="space-y-8">
      <PageHeader title="ტესტები">შეამოწმე ცოდნა. ყოველი ტესტის ბოლოს ნახავ ქულას, ახსნებს და სუსტ მხარეებს.</PageHeader>
      <div className="grid gap-4 md:grid-cols-3">
        <section className="cloth flex flex-col rounded-[14px] p-5"><h2 className="text-xl font-bold text-white">დღის ქვიზი</h2><p className="mt-2 mb-5">10 შემთხვევითი კითხვა იმ მასალიდან, რომელიც უკვე გაიარე.</p><ButtonLink href="/play?kind=DAILY_QUIZ" variant="saffron" className="mt-auto self-start">დაწყება</ButtonLink></section>
        <section className="card flex flex-col p-5"><h2 className="text-xl font-bold">შეცდომების გამეორება</h2><p className="mt-2 mb-5 text-muted">{mistakes > 0 ? `გასასწორებელი გაქვს ${mistakes} შეცდომა.` : "გასასწორებელი შეცდომა არ გაქვს."}</p>{mistakes > 0 && <ButtonLink href="/play?kind=MISTAKES" className="mt-auto self-start">დაწყება</ButtonLink>}</section>
        <AiPracticeCard enabled={aiEnabled()} />
      </div>

      <Section title="ტესტები უნარების მიხედვით">
        <ul className="card divide-y divide-line">
          {skillTests.map((t) => <li key={t.id} className={row}><div><p className="font-semibold">{t.titleKa}</p><p className="text-sm text-muted">{ASSESSMENT_KIND_KA[t.kind]}, {t._count.exercises} სავარჯიშო, {t.minutes} წთ</p></div><div className="flex items-center gap-3">{t.results[0] && <Badge tone={t.results[0].passed ? "good" : "bad"}>{t.results[0].score}%</Badge>}<ButtonLink size="sm" variant="secondary" href={`/tests/${t.id}`}>გახსნა</ButtonLink></div></li>)}
          <li className={row}><div><p className="font-semibold">წერის შეფასება</p><p className="text-sm text-muted">დაწერე ტექსტი და მიიღე ქულა ექვს კრიტერიუმში</p></div><ButtonLink size="sm" variant="secondary" href="/writing">გახსნა</ButtonLink></li>
        </ul>
      </Section>

      <Section title="დონისა და თავების გამოცდები">
        <div className="space-y-3">
          {exams.map((l) => (
            <details key={l.id} className="card" open={l.cefr === user.profile.currentLevel}>
              <summary className="p-4 font-semibold">{l.cefr}: {l.units.filter((u) => u.exam?.passed).length} / {l.units.filter((u) => u.exam).length} თავის გამოცდა ჩაბარებულია</summary>
              <ul className="divide-y divide-line border-t border-line">
                {l.units.filter((u) => u.exam).map((u) => <li key={u.id} className={row}><span>{u.order + 1}. {u.titleKa}</span>{u.exam!.passed ? <Badge tone="good">ჩაბარებულია</Badge> : u.exam!.unlocked ? <ButtonLink size="sm" href={`/tests/${u.exam!.id}`}>გახსნა</ButtonLink> : <span className="text-sm text-muted">ჩაკეტილია</span>}</li>)}
                <li className={row}><strong>{l.cefr} დონის გამოცდა</strong>{l.exam!.passed ? <Badge tone="good">ჩაბარებულია</Badge> : l.exam!.unlocked ? <ButtonLink size="sm" href={`/tests/${l.exam!.id}`}>გახსნა</ButtonLink> : <span className="text-sm text-muted">ჩაკეტილია</span>}</li>
              </ul>
            </details>
          ))}
        </div>
      </Section>

      {results.length > 0 && <Section title="ბოლო შედეგები"><ul className="card divide-y divide-line">{results.map((r) => <li key={r.id}><Link href={`/results/${r.sessionId}`} className={`${row} hover:bg-primary-soft`}><span>{r.session.titleKa}<span className="block text-sm text-muted">{formatDay(r.createdAt)}</span></span><Badge tone={r.passed ? "good" : "bad"}>{r.score}%</Badge></Link></li>)}</ul></Section>}
    </div>
  );
}
