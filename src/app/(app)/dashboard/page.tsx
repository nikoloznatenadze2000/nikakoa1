import { ArrowRight, Bell, Check, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ActivityChart, Ring, SkillBars } from "@/components/charts";
import { ClaimButton } from "@/components/dashboard/claim-button";
import { Badge, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { addDays, formatDay, formatDuration, localDay, SHIELD_DAYS, shieldReady, streakAtRisk } from "@/lib/dates";
import { CEFR_KA, SKILL_KA } from "@/lib/labels";
import { rankFor } from "@/lib/xp";
import { requireUser, type CurrentUser } from "@/server/auth/session";
import { listAchievements, listChallenges } from "@/server/services/activity";
import { getLearningPath, nextStep } from "@/server/services/path";
import { getOverview } from "@/server/services/progress";
import { deckSummary } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "მიზნები" };

/** What a missed day would do to the streak right now. */
function shieldNote(profile: CurrentUser["profile"], streak: number) {
  if (streak === 0) return null;
  const today = localDay(profile.timezone);
  if (streakAtRisk(profile, today)) return "ისწავლე დღეს, რომ არ დაკარგო";
  return shieldReady(profile, today) ? "ერთი დღე დაცულია" : `დაცვა აღდგება ${formatDay(addDays(profile.streakSavedDay!, SHIELD_DAYS))}`;
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [overview, path, challenges, badges, deck] = await Promise.all([
    getOverview(user),
    getLearningPath(user),
    listChallenges(user.id, user.profile.timezone),
    listAchievements(user.id),
    deckSummary(user.id),
  ]);
  const next = nextStep(path, user.profile.currentLevel);
  const level = path?.levels.find((l) => l.cefr === user.profile.currentLevel);
  const rank = rankFor(user.profile.xp);
  const left = Math.max(0, overview.goalXp - overview.todayXp);
  const nextBadges = [...badges].sort((a, b) => Number(Boolean(b.earnedAt)) - Number(Boolean(a.earnedAt)) || b.progress / b.threshold - a.progress / a.threshold).slice(0, 4);

  const stats = [
    { label: "დონე", value: user.profile.currentLevel, note: CEFR_KA[user.profile.currentLevel] },
    { label: "დღე ზედიზედ", value: overview.streak, note: shieldNote(user.profile, overview.streak) ?? `რეკორდი: ${user.profile.longestStreak}` },
    { label: "დასრულებული გაკვეთილი", value: overview.lessonsDone, note: level ? `${level.cefr}: ${level.done} / ${level.total}` : "" },
    { label: "ნასწავლი სიტყვა", value: overview.wordsLearned, note: `გასამეორებელი: ${deck.due}` },
    { label: "სწავლის დრო", value: formatDuration(overview.totalSeconds), note: `რანგი ${rank.rank}` },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold sm:text-3xl">გამარჯობა, {user.profile.displayName}</h1>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <section aria-label="შემდეგი ნაბიჯი" className="cloth flex flex-col rounded-[14px] p-6 sm:p-8">
          {next ? (
            <>
              <p className="text-cloth-ink">{next.level.cefr}{next.unit ? `, თავი ${next.unit.order + 1}: ${next.unit.titleKa}` : ""}</p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{next.titleKa}</h2>
              <p className="mt-3 max-w-xl text-cloth-ink">{next.detailKa}</p>
              <div className="mt-auto flex flex-wrap items-center gap-4 pt-7">
                <ButtonLink href={next.href} variant="saffron" size="lg">{next.type === "exam" ? "გამოცდის დაწყება" : "დაიწყე გაკვეთილი"} <ArrowRight className="size-5" aria-hidden /></ButtonLink>
                {next.lesson && <span>{next.lesson.minutes} წთ, {SKILL_KA[next.lesson.focus]}</span>}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white">ამ დონეზე ღია გაკვეთილი აღარ არის</h2>
              <p className="mt-3 max-w-xl text-cloth-ink">გააგრძელე გრამატიკით, კითხვით და მოსმენით ან გაიმეორე სიტყვები.</p>
              <div className="mt-auto pt-7"><ButtonLink href="/grammar" variant="saffron" size="lg">გრამატიკა</ButtonLink></div>
            </>
          )}
        </section>

        <section aria-label="დღის მიზანი" className="card flex flex-row items-center gap-5 p-5 lg:flex-col lg:justify-center lg:text-center">
          <Ring value={overview.todayXp} max={overview.goalXp} label={`დღის მიზანი: ${overview.todayXp} / ${overview.goalXp} XP`}>
            <span className="block text-2xl font-bold tabular-nums">{overview.todayXp}</span>
            <span className="text-sm text-muted">/ {overview.goalXp} XP</span>
          </Ring>
          <div>
            <h2 className="font-bold">დღის მიზანი</h2>
            <p className="mt-1 text-[15px] text-muted">{left === 0 ? "დღევანდელი მიზანი შესრულებულია." : `დარჩა ${left} XP.`}</p>
            <Link href="/reminder" className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"><Bell className="size-4" aria-hidden />შეხსენება</Link>
          </div>
        </section>
      </div>

      <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-line md:grid-cols-5">
        {stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col bg-surface p-4 ${i === stats.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums">{s.value}</dd>
            <dd className="text-sm text-muted">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="ეს კვირა, XP" action={<Link href="/progress" className="font-medium text-primary underline-offset-4 hover:underline">სრული პროგრესი</Link>}>
          <div className="card p-5"><ActivityChart days={overview.week} goal={overview.goalXp} today={overview.todayKey} /><Link href="/progress/week" className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">კვირის შეჯამება<ArrowRight className="size-4" aria-hidden /></Link></div>
        </Section>
        <Section title="უნარები">
          <div className="card p-5"><SkillBars scores={overview.skills} /></div>
        </Section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="გამოწვევები">
          <ul className="card divide-y divide-line">
            {challenges.map((c) => (
              <li key={c.id} className="p-4">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{c.titleKa}</p>
                    <p className="text-sm text-muted">{c.period === "DAILY" ? "დღის" : "კვირის"} გამოწვევა, +{c.xpReward} XP</p>
                  </div>
                  {c.claimed ? <Badge tone="good"><Check className="size-4" aria-hidden />აღებულია</Badge> : c.progress >= c.target ? <ClaimButton id={c.id} /> : <span className="shrink-0 text-sm tabular-nums">{c.progress} / {c.target}</span>}
                </div>
                <ProgressBar value={c.progress} max={c.target} label={c.titleKa} tone="saffron" />
              </li>
            ))}
          </ul>
        </Section>
        <Section title="მიღწევები" action={<Link href="/progress#badges" className="font-medium text-primary underline-offset-4 hover:underline">ყველა</Link>}>
          <ul className="grid grid-cols-2 gap-3">
            {nextBadges.map((b) => (
              <li key={b.id} className="card p-4">
                <span aria-hidden className={`text-3xl ${b.earnedAt ? "" : "opacity-40 grayscale"}`}>{b.icon}</span>
                <p className="mt-2 font-semibold">{b.titleKa}</p>
                <p className="mt-0.5 text-sm text-muted">{b.earnedAt ? b.descriptionKa : <span className="inline-flex items-center gap-1"><Lock className="size-3.5" aria-hidden />{b.progress} / {b.threshold}</span>}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
