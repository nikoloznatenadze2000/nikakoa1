import Link from "next/link";
import { ActiveUsersChart } from "@/components/admin/active-users-chart";
import { Table } from "@/components/admin/table";
import { PageHeader, Section } from "@/components/ui";
import { auditText, formatDateTime } from "@/lib/admin/labels";
import { CEFR_KA } from "@/lib/labels";
import { requireAdmin } from "@/server/auth/session";
import { getStats } from "@/server/services/admin/stats";

export default async function AdminHomePage() {
  await requireAdmin();
  const s = await getStats();
  const tiles: [label: string, value: number | string, note?: string][] = [
    ["მომხმარებელი", s.users, `ბოლო 7 დღეში დაემატა ${s.newUsers}`],
    ["აქტიური დღეს", s.activeToday, `ბოლო 7 დღეში ${s.activeWeek}`],
    ["პრემიუმ გეგმა", s.premium],
    ["დასრულებული გაკვეთილი", s.lessonsDone],
    ["ჩაბარებული ტესტი", s.tests, s.averageScore === null ? "საშუალო ქულა ჯერ არ არის" : `საშუალო ქულა ${s.averageScore}%`],
    ["AI საუბარი და ნაწერი", s.speaking + s.writing, `${s.speaking} საუბარი, ${s.writing} ნაწერი`],
  ];
  const largest = Math.max(1, ...s.levels.map((l) => l.users));
  return (
    <div className="max-w-6xl space-y-8">
      <PageHeader title="სტატისტიკა" />
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map(([label, value, note]) => (
          <div key={label} className="card p-4 sm:p-5">
            <dt className="text-[15px] text-muted">{label}</dt>
            <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
            {note && <dd className="mt-1 text-sm text-muted">{note}</dd>}
          </div>
        ))}
      </dl>
      <div className="grid gap-8 xl:grid-cols-2">
        <Section title="აქტიური მოსწავლეები, 28 დღე"><div className="card p-5"><ActiveUsersChart days={s.days} /></div></Section>
        <Section title="მოსწავლეების დონეები">
          <dl className="card space-y-4 p-5">
            {s.levels.map((l) => (
              <div key={l.cefr} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-3 text-[15px]">
                <dt>{l.cefr} <span className="text-muted">{CEFR_KA[l.cefr]}</span></dt>
                <dd className="h-2 rounded-full bg-sunken" aria-hidden><div className="h-full rounded-full bg-primary" style={{ width: `${(l.users / largest) * 100}%` }} /></dd>
                <dd className="text-right font-semibold tabular-nums">{l.users}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
      <Section title="ყველაზე რთული კითხვები">
        {s.hard.length === 0 ? <p className="card p-5 text-muted">მონაცემები გამოჩნდება, როცა ერთ კითხვას მინიმუმ სამჯერ უპასუხებენ.</p> : (
          <Table label="ყველაზე რთული კითხვები" head={["კითხვა", "სწორი პასუხი", "შეცდომა", "პასუხი"]}>
            {s.hard.map((q) => <tr key={q.id}><td className="max-w-80 truncate">{q.prompt || "აუდიო ან სიტყვების დალაგება"}</td><td className="max-w-60 truncate text-muted">{q.answer}</td><td className="tabular-nums">{q.wrong}%</td><td className="tabular-nums">{q.attempts}</td></tr>)}
          </Table>
        )}
      </Section>
      {s.reports.length > 0 && (
        <Section title="გასაჩივრებული AI პასუხები">
          <ul className="card divide-y divide-line">
            {s.reports.map((r) => <li key={r.id} className="flex flex-wrap justify-between gap-x-4 px-4 py-3 text-[15px]"><span lang="en" className="max-w-3xl">{r.text}</span><time dateTime={r.at.toISOString()} className="text-sm text-muted">{formatDateTime(r.at)}</time></li>)}
          </ul>
        </Section>
      )}
      <Section title="ბოლო ცვლილებები" action={<Link href="/admin/users" className="font-semibold text-primary underline-offset-4 hover:underline">მომხმარებლები</Link>}>
        {s.log.length === 0 ? <p className="card p-5 text-muted">ცვლილებები ჯერ არ არის.</p> : (
          <ul className="card divide-y divide-line">
            {s.log.map((l) => <li key={l.id} className="flex flex-wrap justify-between gap-x-4 px-4 py-3 text-[15px]"><span><strong>{l.who}</strong> {auditText(l.action, l.entity, l.title)}</span><time dateTime={l.at.toISOString()} className="text-sm text-muted">{formatDateTime(l.at)}</time></li>)}
          </ul>
        )}
      </Section>
    </div>
  );
}
