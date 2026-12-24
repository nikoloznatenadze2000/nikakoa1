import type { Metadata } from "next";
import { AudioLines, Ear, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { FreeTopicForm, ScenarioButton } from "@/components/speaking/start";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { formatDay } from "@/lib/dates";
import { SPEAKING_MODE_KA } from "@/lib/labels";
import { SCENARIOS } from "@/lib/speaking";
import type { SpeakingMode } from "@/generated/prisma/enums";
import { aiEnabled } from "@/server/ai/claude";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { usageToday } from "@/server/services/usage";

export const metadata: Metadata = { title: "საუბარი" };

const MODES: SpeakingMode[] = ["BEGINNER", "EVERYDAY", "BUSINESS", "INTERVIEW", "TRAVEL", "ACADEMIC"];

const WITHOUT_AI = [
  { href: "/speaking/scenes", title: "საუბრის სცენები", about: "კაფე, აეროპორტი, ექიმი, გასაუბრება: აირჩიე, რას იტყვი", icon: MessagesSquare },
  { href: "/speaking/repeat", title: "მოუსმინე და გაიმეორე", about: "ჩაწერე შენი ხმა და შეადარე ნიმუშს", icon: AudioLines },
  { href: "/speaking/sounds", title: "რთული ბგერები", about: "ship თუ sheep? ბგერები, რომლებიც ქართულში არ გვაქვს", icon: Ear },
];

export default async function SpeakingPage() {
  const user = await requireUser();
  const enabled = aiEnabled();
  const [usage, sessions] = await Promise.all([
    usageToday(user, "aiSession"),
    db.speakingSession.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, take: 8 }),
  ]);
  const left = Math.max(0, (usage.limit ?? 0) - usage.used);
  const topicOf = (topic: string) => SCENARIOS.find((s) => s.setting === topic)?.titleKa ?? topic.replace("Free conversation about: ", "");
  return (
    <div className="space-y-8">
      <PageHeader title="საუბარი AI რეპეტიტორთან">აირჩიე სიტუაცია და ილაპარაკე ხმით ან წერით. რეპეტიტორი შენს დონეს ({user.profile.currentLevel}) მოერგება და შეცდომებს ქართულად აგიხსნის.</PageHeader>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WITHOUT_AI.map(({ href, title, about, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Icon className="size-6" aria-hidden /></span>
              <span><span className="block text-lg font-bold">{title}</span><span className="block text-[15px] text-muted">{about}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      {enabled ? <p className="text-muted">დღეს დარჩენილია {left} საუბარი {usage.limit}-დან.</p> : <Notice tone="saffron">AI რეპეტიტორი ჯერ არ არის ჩართული. მანამდე ლაპარაკში <Link href="/speaking/scenes" className="font-semibold underline">სცენებით</Link> ივარჯიშე.</Notice>}
      <Section title="თავისუფალი საუბარი"><FreeTopicForm disabled={!enabled || left === 0} /></Section>
      {MODES.map((mode) => (
        <Section key={mode} title={SPEAKING_MODE_KA[mode]}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SCENARIOS.filter((s) => s.mode === mode).map((s) => <li key={s.id}><ScenarioButton id={s.id} mode={s.mode} emoji={s.emoji} title={s.titleKa} disabled={!enabled || left === 0} /></li>)}
          </ul>
        </Section>
      ))}
      {sessions.length > 0 && (
        <Section title="წინა საუბრები">
          <ul className="card divide-y divide-line">
            {sessions.map((s) => <li key={s.id}><Link href={`/speaking/${s.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-primary-soft"><span><span className="font-medium">{topicOf(s.topic)}</span><span className="block text-sm text-muted">{SPEAKING_MODE_KA[s.mode]}, {formatDay(s.startedAt)}</span></span>{s.overall === null ? <Badge tone="saffron">დაუსრულებელი</Badge> : <Badge tone="good">{s.overall}%</Badge>}</Link></li>)}
          </ul>
        </Section>
      )}
    </div>
  );
}
