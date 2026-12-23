import { Heart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Ring } from "@/components/charts";
import { Mascot } from "@/components/mascot";
import { LessonPath, type PathNode } from "@/components/path/lesson-path";
import { EmptyState, FilterLinks, Notice, ProgressBar } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { localDay, streakAtRisk } from "@/lib/dates";
import { MAX_HEARTS, waitText } from "@/lib/hearts";
import { SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listChallenges } from "@/server/services/activity";
import { heartsOf } from "@/server/services/hearts";
import { getLearningPath, nextStep, type LearningPath } from "@/server/services/path";

export const metadata: Metadata = { title: "სწავლა" };

type Level = LearningPath["levels"][number];
type Unit = Level["units"][number];

function unitNodes(unit: Unit, level: Level, nextHref: string | undefined): PathNode[] {
  const lessons = unit.lessons.map((l): PathNode => ({
    id: l.id,
    kind: "lesson",
    title: l.titleKa,
    about: l.state === "locked" ? (level.needsPremium ? "ეს დონე პრემიუმ გეგმაშია." : "გაიხსნება, როცა წინა გაკვეთილს დაასრულებ.") : l.state === "soon" ? "ეს გაკვეთილი მზადდება." : l.objectiveKa,
    state: l.state,
    playHref: `/play?kind=LESSON&ref=${l.id}`,
    detailsHref: `/learn/lesson/${l.id}`,
    note: `${SKILL_KA[l.focus]}, ${l.state === "completed" ? `საუკეთესო შედეგი ${l.bestScore}%` : `${l.minutes} წთ`}`,
    isNext: nextHref === `/learn/lesson/${l.id}`,
  }));
  return unit.exam && lessons.some((l) => l.state !== "soon") ? [...lessons, examNode(unit.exam, "თავის გამოცდა", "ჩააბარე და გახსენი შემდეგი თავი.", nextHref)] : lessons;
}

function examNode(exam: NonNullable<Unit["exam"]>, title: string, about: string, nextHref: string | undefined): PathNode {
  return {
    id: exam.id,
    kind: "exam",
    title,
    about: exam.unlocked || exam.passed ? about : "გაიხსნება, როცა წინა ნაბიჯებს დაასრულებ.",
    state: exam.passed ? "completed" : exam.unlocked ? "open" : "locked",
    playHref: `/tests/${exam.id}`,
    note: exam.passed ? "ჩაბარებულია" : "საჭიროა 70%",
    isNext: nextHref === `/tests/${exam.id}`,
  };
}

export default async function LearnPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requireUser();
  const { profile } = user;
  const [path, query, today, challenges] = await Promise.all([
    getLearningPath(user),
    searchParams,
    db.dailyGoal.findUnique({ where: { userId_day: { userId: user.id, day: localDay(profile.timezone) } } }),
    listChallenges(user.id, profile.timezone),
  ]);
  const level = path?.levels.find((l) => l.cefr === query.level) ?? path?.levels.find((l) => l.cefr === profile.currentLevel) ?? path?.levels[0];
  if (!path || !level) return <EmptyState title="კურსი ჯერ არ არის გამოქვეყნებული">ადმინისტრატორი მალე დაამატებს მასალას.</EmptyState>;

  const nextHref = nextStep(path, profile.currentLevel)?.href;
  const xp = today?.xp ?? 0;
  const left = Math.max(0, profile.dailyGoalXp - xp);
  const hearts = heartsOf(user);
  const rescue = xp === 0 && streakAtRisk(profile, localDay(profile.timezone));

  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        <h1 className="sr-only">სასწავლო გზა</h1>
        <div className="mb-5 flex items-center gap-3">
          <Mascot mood={left === 0 ? "cheer" : "happy"} className="size-20 shrink-0" />
          <p className="card relative px-4 py-3 text-[17px] font-medium">
            {level.total === 0 ? "ამ დონის გაკვეთილებს ჯერ ვამზადებ. მალე დავიწყებთ!" : rescue ? `გუშინ გამოტოვე, მაგრამ შენი სერია დაცულია (${profile.streak}). ისწავლე დღესვე, რომ არ დაკარგო!` : level.done === 0 && xp === 0 ? `გამარჯობა, ${profile.displayName}! მე ჯიკო ვარ. დავიწყოთ პირველი გაკვეთილით.` : left === 0 ? "დღევანდელი მიზანი შესრულებულია. ყოჩაღ!" : `დღის მიზნამდე ${left} XP დარჩა. წავედით!`}
          </p>
        </div>
        <FilterLinks label="დონეები" items={path.levels.map((l) => ({ href: `/learn?level=${l.cefr}`, label: l.cefr, active: l.cefr === level.cefr }))} />
        {level.total > 0 ? <div className="mt-4 mb-6 flex items-center gap-4">
          <ProgressBar value={level.done} max={level.total} label={`${level.cefr} პროგრესი`} tone="saffron" />
          <span className="shrink-0 text-sm text-muted tabular-nums">{level.done} / {level.total} გაკვეთილი</span>
        </div> : <div className="mt-4" />}
        {level.needsPremium && level.total > 0 && <div className="mb-6"><Notice tone="saffron">ეს დონე პრემიუმ გეგმაშია. <Link href="/settings#plan" className="font-semibold underline">ნახე გეგმები</Link></Notice></div>}
        {level.total === 0 && <div className="mb-6"><Notice>ამ დონის გაკვეთილები მზადდება. მანამდე ივარჯიშე <Link href={`/grammar?level=${level.cefr}`} className="font-semibold underline">გრამატიკაში</Link> და <Link href={`/reading?level=${level.cefr}`} className="font-semibold underline">კითხვაში</Link>.</Notice></div>}

        {level.units.map((unit) => (
          <section key={unit.id} aria-labelledby={`unit-${unit.id}`} className="mb-8">
            <div className={`sticky top-[61px] z-10 mb-4 rounded-[14px] px-5 py-3.5 ${unit.unlocked ? "cloth" : "border border-line bg-sunken"}`}>
              <p className={`text-sm font-medium ${unit.unlocked ? "" : "text-muted"}`}>{level.cefr}, თავი {unit.order + 1}</p>
              <h2 id={`unit-${unit.id}`} className={`text-lg font-bold ${unit.unlocked ? "text-white" : ""}`}>{unit.titleKa}</h2>
            </div>
            <LessonPath nodes={unitNodes(unit, level, nextHref)} />
          </section>
        ))}
        {level.exam && level.total > 0 && (
          <section aria-labelledby="level-exam">
            <div className="cloth rounded-[14px] px-5 py-3.5"><h2 id="level-exam" className="text-lg font-bold text-white">{level.cefr} დონის ფინალი</h2></div>
            <LessonPath nodes={[examNode(level.exam, `${level.cefr} დონის გამოცდა`, "დაადასტურე დონე და გადადი შემდეგზე.", nextHref)]} />
          </section>
        )}
      </div>

      <aside className="hidden space-y-4 lg:block">
        <div className="sticky top-20 space-y-4">
          <section className="card flex items-center gap-4 p-4">
            <Ring size={96} value={xp} max={profile.dailyGoalXp} label={`დღის მიზანი: ${xp} / ${profile.dailyGoalXp} XP`}><span className="block text-xl font-bold tabular-nums">{xp}</span><span className="text-xs text-muted">/ {profile.dailyGoalXp} XP</span></Ring>
            <div><h2 className="font-bold">დღის მიზანი</h2><p className="mt-1 text-[15px] text-muted">{left === 0 ? "შესრულებულია" : `დარჩა ${left} XP`}</p></div>
          </section>
          {hearts && (
            <section className="card p-4">
              <h2 className="font-bold">გულები</h2>
              <p className="mt-2 flex gap-1" aria-label={`${hearts.count} გული ${MAX_HEARTS}-დან`} role="img">{Array.from({ length: MAX_HEARTS }, (_, i) => <Heart key={i} className={`size-6 ${i < hearts.count ? "fill-bad text-bad" : "text-control"}`} aria-hidden />)}</p>
              <p className="mt-2 text-[15px] text-muted">{hearts.nextAt ? `შემდეგი დაბრუნდება ${waitText(hearts.nextAt)}. ვარჯიშიც გიბრუნებს.` : "გაკვეთილში შეცდომა ერთ გულს გაკლებს. ახალ სიტყვაზე გული არ იკარგება."}</p>
              {hearts.nextAt && <ButtonLink href="/practice" variant="secondary" size="sm" className="mt-3">დაიბრუნე ვარჯიშით</ButtonLink>}
            </section>
          )}
          <section className="card p-4">
            <div className="mb-3 flex justify-between gap-2"><h2 className="font-bold">გამოწვევები</h2><Link href="/dashboard" className="text-[15px] font-medium text-primary underline-offset-4 hover:underline">ყველა</Link></div>
            <ul className="space-y-3">{challenges.filter((c) => !c.claimed).slice(0, 3).map((c) => <li key={c.id}><p className="mb-1.5 flex justify-between gap-2 text-[15px]"><span>{c.titleKa}</span><span className="text-muted tabular-nums">{c.progress} / {c.target}</span></p><ProgressBar value={c.progress} max={c.target} label={c.titleKa} tone="saffron" /></li>)}</ul>
          </section>
        </div>
      </aside>
    </div>
  );
}
