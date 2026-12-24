import { Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { Badge, EmptyState } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { daysBetween, localDay, weekStart } from "@/lib/dates";
import { requireUser } from "@/server/auth/session";
import { weeklyLeaderboard } from "@/server/services/activity";

export const metadata: Metadata = { title: "კვირის რეიტინგი" };

const MEDAL = ["bg-saffron text-[#2b1a00]", "bg-[#c9d3e4] text-[#14203c]", "bg-[#d99a66] text-[#2b1a00]"];

export default async function LeaguePage() {
  const user = await requireUser();
  const board = await weeklyLeaderboard(user.id, user.profile.timezone);
  const today = localDay(user.profile.timezone);
  const left = 7 - daysBetween(weekStart(today), today);
  const me = board.find((b) => b.isMe);
  return (
    <div className="mx-auto max-w-2xl">
      <header className="cloth mb-6 flex items-center gap-5 rounded-[14px] p-5 sm:p-7">
        <Mascot mood={me && me.place <= 3 ? "cheer" : "happy"} className="size-24 shrink-0" />
        <div>
          <h1 className="text-2xl font-bold text-white">კვირის რეიტინგი</h1>
          <p className="mt-1">{me ? `შენ ${me.place === 1 ? "პირველ" : `მე-${me.place}`} ადგილზე ხარ.` : "დაასრულე გაკვეთილი და გამოჩნდები სიაში."} {left === 1 ? "დღეს ბოლო დღეა." : `დარჩა ${left} დღე.`}</p>
        </div>
      </header>
      <Link href="/friends" className="card mb-6 flex items-center gap-4 p-4 transition-colors hover:border-primary">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Users className="size-6" aria-hidden /></span>
        <span><span className="block text-lg font-bold">მეგობრები</span><span className="block text-[15px] text-muted">დაამატე მეგობარი და შეასრულეთ კვირის მიზანი ერთად</span></span>
      </Link>
      {board.length === 0 ? (
        <EmptyState title="ამ კვირაში ჯერ არავის უვარჯიშია" action={<ButtonLink href="/learn">დაიწყე პირველმა</ButtonLink>} />
      ) : (
        <ol className="card divide-y divide-line overflow-hidden">
          {board.map((b) => (
            <li key={b.place} className={`flex items-center gap-4 px-4 py-3 ${b.isMe ? "bg-primary-soft font-semibold" : ""}`}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-full font-bold tabular-nums ${MEDAL[b.place - 1] ?? "text-muted"}`}>{b.place}</span>
              <span className="min-w-0 flex-1 truncate">{b.name}{b.isMe && " (შენ)"}</span>
              <Badge>{b.level}</Badge>
              <span className="w-20 text-right tabular-nums">{b.xp} XP</span>
            </li>
          ))}
        </ol>
      )}
      {!user.profile.showOnLeaderboard && <p className="mt-4 text-muted">შენი სახელი სიაში არ ჩანს, რადგან პროფილში ასე გაქვს არჩეული.</p>}
    </div>
  );
}
