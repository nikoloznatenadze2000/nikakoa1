import type { Metadata } from "next";
import Link from "next/link";
import { ActivityChart, SkillBars } from "@/components/charts";
import { Badge, EmptyState, Notice, PageHeader, ProgressBar, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { addDays, formatDay, formatDuration, localDay } from "@/lib/dates";
import { CEFR_KA, SKILL_KA } from "@/lib/labels";
import { PLANS } from "@/lib/plans";
import { rankFor } from "@/lib/xp";
import { requireUser } from "@/server/auth/session";
import { listAchievements } from "@/server/services/activity";
import { listCertificates } from "@/server/services/certificates";
import { getLearningPath, recommendLessons } from "@/server/services/path";
import { dailySeries, getHistory, getOverview, weakSkills } from "@/server/services/progress";

export const metadata: Metadata = { title: "ჩემი პროგრესი" };
const DAYS = 28;

export default async function ProgressPage() {
  const user = await requireUser();
  const today = localDay(user.profile.timezone);
  const [overview, month, badges, path, history, certificates] = await Promise.all([
    getOverview(user),
    dailySeries(user.id, addDays(today, 1 - DAYS), DAYS),
    listAchievements(user.id),
    getLearningPath(user),
    getHistory(user.id),
    listCertificates(user.id),
  ]);
  const rank = rankFor(user.profile.xp);
  const weak = weakSkills(overview.skills);
  const recommended = recommendLessons(path, weak);
  const activeDays = overview.week.filter((d) => d.met).length;
  const detailed = PLANS[user.tier].detailedAnalytics;

  return (
    <div className="space-y-10">
      <PageHeader title="ჩემი პროგრესი" />
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card p-5"><div className="mb-2 flex justify-between gap-3"><h2 className="font-bold">რანგი {rank.rank}</h2><span className="text-muted tabular-nums">{rank.into} / {rank.needed} XP</span></div><ProgressBar value={rank.into} max={rank.needed} label="შემდეგ რანგამდე" tone="saffron" /><p className="mt-3 text-muted">სულ {user.profile.xp} XP, სწავლის დრო {formatDuration(overview.totalSeconds)}</p></section>
        <section className="card p-5"><div className="mb-2 flex justify-between gap-3"><h2 className="font-bold">კვირის მიზანი</h2><span className="text-muted tabular-nums">{activeDays} / {user.profile.weeklyGoalDays} დღე</span></div><ProgressBar value={activeDays} max={user.profile.weeklyGoalDays} label="კვირის მიზანი" tone="good" /><p className="mt-3 text-muted">ითვლება დღეები, როცა დღის მიზანი შეასრულე. <Link href="/progress/week" className="font-medium text-primary underline underline-offset-4">კვირის შეჯამება</Link></p></section>
      </div>

      <Section title="ბოლო 28 დღე, XP">
        {detailed ? <div className="card p-5"><ActivityChart days={month} goal={overview.goalXp} today={overview.todayKey} /></div> : <Notice>თვის დეტალური ანალიტიკა პრემიუმ გეგმაშია. კვირის გრაფიკი <Link href="/dashboard" className="font-semibold underline">მიზნების გვერდზეა</Link>. <Link href="/settings#plan" className="font-semibold underline">ნახე გეგმები</Link></Notice>}
      </Section>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="უნარები"><div className="card p-5"><SkillBars scores={overview.skills} /></div></Section>
        <Section title="რა ისწავლო შემდეგ">
          <div className="card space-y-3 p-5">
            <p>{weak.length > 0 ? <>ყველაზე მეტად დაგეხმარება: <strong>{weak.slice(0, 2).map((s) => SKILL_KA[s]).join(", ")}</strong>.</> : "სუსტი მხარე ჯერ არ ჩანს. გააგრძელე სასწავლო გზა."}</p>
            <ul className="space-y-2">{recommended.map((l) => <li key={l.id}><Link href={`/learn/lesson/${l.id}`} className="font-medium text-primary underline underline-offset-4">{l.titleKa}</Link><span className="block text-sm text-muted">{l.objectiveKa}</span></li>)}</ul>
          </div>
        </Section>
      </div>

      {certificates.length > 0 && (
        <Section title="სერტიფიკატები">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((c) => (
              <li key={c.level}>
                <Link href={`/certificate/${c.level}`} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-soft font-bold text-saffron-ink">{c.level}</span>
                  <span><span className="block font-semibold">{CEFR_KA[c.level]}</span><span className="block text-sm text-muted">{c.score}%, {formatDay(localDay(user.profile.timezone, c.passedAt))}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div id="badges" className="scroll-mt-20">
        <Section title={`მიღწევები: ${badges.filter((b) => b.earnedAt).length} / ${badges.length}`}>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{badges.map((b) => <li key={b.id} className="card p-4"><span aria-hidden className={`text-3xl ${b.earnedAt ? "" : "opacity-40 grayscale"}`}>{b.icon}</span><p className="mt-2 font-semibold">{b.titleKa}</p><p className="mt-0.5 mb-3 text-sm text-muted">{b.descriptionKa}</p>{b.earnedAt ? <Badge tone="good">{formatDay(b.earnedAt)}</Badge> : <><ProgressBar value={b.progress} max={b.threshold} label={b.titleKa} /><p className="mt-1 text-sm text-muted tabular-nums">{b.progress} / {b.threshold}</p></>}</li>)}</ul>
        </Section>
      </div>

      <Section title="ბოლო აქტივობა">
        {history.sessions.length === 0 ? <EmptyState title="აქტივობა ჯერ არ არის" action={<ButtonLink href="/learn">პირველი გაკვეთილი</ButtonLink>}>დასრულებული სავარჯიშოები აქ გამოჩნდება.</EmptyState> : (
          <ul className="card divide-y divide-line">
            {history.sessions.map((s) => <li key={s.id}><Link href={`/results/${s.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-primary-soft"><span>{s.titleKa}<span className="block text-sm text-muted">{formatDay(s.completedAt!)}, +{s.xp} XP</span></span><Badge tone={(s.score ?? 0) >= 60 ? "good" : "bad"}>{s.score}%</Badge></Link></li>)}
            {history.speaking.map((s) => <li key={s.id}><Link href={`/speaking/${s.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-primary-soft"><span>AI საუბარი<span className="block text-sm text-muted">{formatDay(s.endedAt!)}</span></span><Badge tone="good">{s.overall}%</Badge></Link></li>)}
            {history.writing.map((s) => <li key={s.id}><Link href={`/writing/result/${s.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-primary-soft"><span>წერა: {s.prompt?.titleKa}<span className="block text-sm text-muted">{formatDay(s.createdAt)}</span></span><Badge tone="good">{s.score}%</Badge></Link></li>)}
          </ul>
        )}
      </Section>
    </div>
  );
}
