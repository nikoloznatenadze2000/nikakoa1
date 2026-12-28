import Link from "next/link";
import { notFound } from "next/navigation";
import { Table } from "@/components/admin/table";
import { UserControls } from "@/components/admin/user-controls";
import { ActivityChart, SkillBars } from "@/components/charts";
import { Badge, PageHeader, Section } from "@/components/ui";
import { formatDateTime } from "@/lib/admin/labels";
import { contacts } from "@/lib/contact";
import { formatDuration } from "@/lib/dates";
import { formatGel, PAYMENT_STATUS } from "@/lib/money";
import { requireAdmin } from "@/server/auth/session";
import { getStudent } from "@/server/services/admin/users";

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const s = await getStudent(id);
  if (!s) notFound();
  const { user, profile } = s;
  const facts: [string, string | number][] = [
    ["დონე", profile.currentLevel], ["XP", profile.xp], ["უძლიერესი სერია", `${profile.longestStreak} დღე`], ["ნასწავლი სიტყვა", s.words],
    ["დრო, 28 დღე", `${s.activity.reduce((sum, d) => sum + d.minutes, 0)} წთ`], ["რეგისტრაცია", formatDateTime(user.createdAt)],
  ];
  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <Link href="/admin/users" className="text-primary underline-offset-4 hover:underline">მომხმარებლები</Link>
        <div className="mt-3"><PageHeader title={profile.displayName}>{contacts(user)}</PageHeader></div>
        <div className="flex flex-wrap gap-2">
          <Badge tone={s.tier === "PREMIUM" ? "saffron" : "neutral"}>{s.tier === "PREMIUM" ? `პრემიუმ${user.subscription?.currentPeriodEnd ? `, ${formatDateTime(user.subscription.currentPeriodEnd)}-მდე` : ""}` : "უფასო გეგმა"}</Badge>
          {user.role === "ADMIN" && <Badge tone="primary">ადმინი</Badge>}
          {user.email && !user.emailVerifiedAt && <Badge>ელფოსტა დაუდასტურებელია</Badge>}
          {!user.isActive && <Badge tone="bad">შეჩერებული</Badge>}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {facts.map(([label, value]) => <div key={label} className="card p-4"><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-bold">{value}</dd></div>)}
      </dl>
      <UserControls id={id} isSelf={id === admin.id} isAdmin={user.role === "ADMIN"} isActive={user.isActive} isPremium={s.tier === "PREMIUM"} talksPerDay={profile.talksPerDay} />
      {s.payments.length > 0 && (
        <Section title="გადახდები">
          <Table label="გადახდები" head={["თარიღი", "თანხა", "სტატუსი", "ბანკის შეკვეთა"]}>
            {s.payments.map((p) => <tr key={p.id}><td>{formatDateTime(p.createdAt)}</td><td className="tabular-nums">{formatGel(p.amount)}</td><td><Badge tone={p.status === "PAID" ? "good" : p.status === "FAILED" ? "bad" : "neutral"}>{PAYMENT_STATUS[p.status]}</Badge></td><td className="text-sm text-muted">{p.orderId ?? ""}</td></tr>)}
          </Table>
        </Section>
      )}
      <div className="grid gap-8 xl:grid-cols-2">
        <Section title="აქტივობა, 28 დღე"><div className="card p-5"><ActivityChart days={s.activity} goal={profile.dailyGoalXp} today={s.today} /></div></Section>
        <Section title="უნარები"><div className="card p-5"><SkillBars scores={s.skills} /></div></Section>
      </div>
      <Section title="გაკვეთილები">
        {s.lessons.length === 0 ? <p className="card p-5 text-muted">გაკვეთილი ჯერ არ დაუწყია.</p> : (
          <Table label="გაკვეთილები" head={["გაკვეთილი", "თავი", "სტატუსი", "შედეგი", "დრო"]}>
            {s.lessons.map((p) => <tr key={p.lessonId}><td className="font-medium">{p.lesson.titleKa}</td><td className="text-muted">{p.lesson.unit.level.cefr}, {p.lesson.unit.titleKa}</td><td>{p.status === "COMPLETED" ? <Badge tone="good">დასრულებული</Badge> : <Badge>დაწყებული</Badge>}</td><td className="tabular-nums">{p.bestScore}%</td><td>{formatDuration(p.seconds)}</td></tr>)}
          </Table>
        )}
      </Section>
      <div className="grid gap-8 xl:grid-cols-2">
        <Section title="ბოლო ტესტები">
          {s.history.tests.length === 0 ? <p className="card p-5 text-muted">ტესტი ჯერ არ ჩაუბარებია.</p> : (
            <ul className="card divide-y divide-line">{s.history.tests.map((t) => <li key={t.id} className="flex justify-between gap-4 px-4 py-3"><span>{t.session.titleKa}</span><Badge tone={t.passed ? "good" : "bad"}>{t.score}%</Badge></li>)}</ul>
          )}
        </Section>
        <Section title="განმეორებადი შეცდომები">
          {s.mistakes.length === 0 ? <p className="card p-5 text-muted">გამოუსწორებელი შეცდომა არ არის.</p> : (
            <ul className="card divide-y divide-line">{s.mistakes.map((m) => <li key={m.questionId} className="px-4 py-3"><p>{m.question.prompt || m.question.promptKa}</p><p className="text-sm text-muted">სწორია: {m.question.answers[0]?.text} · {m.count}-ჯერ</p></li>)}</ul>
          )}
        </Section>
      </div>
    </div>
  );
}
