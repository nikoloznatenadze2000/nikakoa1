import { Heart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InstallCard } from "@/components/install/install-card";
import { Mascot } from "@/components/mascot";
import { GoalPicker } from "@/components/practice/goal-picker";
import { PRACTICE } from "@/components/shell/nav";
import { PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { GOALS } from "@/lib/goals";
import { MAX_HEARTS } from "@/lib/hearts";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { heartsOf } from "@/server/services/hearts";
import { suggestFor } from "@/server/services/recommend";
import { deckSummary } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "ვარჯიში" };

export default async function PracticePage() {
  const user = await requireUser();
  const { goal } = user.profile;
  const [mistakes, deck, suggestions] = await Promise.all([db.userMistake.count({ where: { userId: user.id, resolvedAt: null } }), deckSummary(user.id), goal ? suggestFor(user, goal) : []]);
  const hearts = heartsOf(user);
  const earns = hearts !== null && hearts.count < MAX_HEARTS;
  return (
    <>
      <PageHeader title="ვარჯიში" />
      <section className="cloth mb-8 flex items-center gap-5 rounded-[14px] p-5 sm:p-7">
        <Mascot mood={mistakes > 0 ? "think" : "happy"} className="hidden size-28 shrink-0 sm:block" />
        <div>
          <h2 className="text-xl font-bold text-white">{mistakes > 0 ? "გაიმეორე შეცდომები" : deck.due > 0 ? "გაიმეორე სიტყვები" : "დღის ქვიზი"}</h2>
          <p className="mt-1">{mistakes > 0 ? `გასასწორებელი გაქვს ${mistakes} შეცდომა.` : deck.due > 0 ? `დღეს გასამეორებელია ${deck.due} სიტყვა.` : "10 კითხვა შენი დონის მასალიდან."}</p>
          {mistakes > 0 && earns && <p className="mt-2 flex items-center gap-1.5 font-semibold text-white"><Heart className="size-5 fill-current text-[#ff9c94]" aria-hidden />დასრულებისას ერთ გულს დაიბრუნებ</p>}
          <ButtonLink href={mistakes > 0 ? "/play?kind=MISTAKES" : deck.due > 0 ? "/vocabulary/review" : "/play?kind=DAILY_QUIZ"} variant="saffron" size="lg" className="mt-4">დაწყება</ButtonLink>
        </div>
      </section>
      {!goal ? (
        <Section title="რისთვის სწავლობ ინგლისურს?" className="mb-8"><GoalPicker /></Section>
      ) : suggestions.length > 0 && (
        <Section title={`შენი მიზნისთვის: ${GOALS[goal].titleKa}`} className="mb-8" action={<Link href="/settings" className="font-medium text-primary underline-offset-4 hover:underline">შეცვლა</Link>}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="card flex h-full items-center gap-3 p-4 transition-colors hover:border-primary">
                  <span aria-hidden className="text-2xl">{s.emoji}</span>
                  <span className="min-w-0"><span className="block font-semibold">{s.titleKa}</span><span className="block text-sm text-muted">{s.note}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRACTICE.map(({ href, label, about, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Icon className="size-6" aria-hidden /></span>
              <span><span className="block text-lg font-bold">{label}</span><span className="block text-[15px] text-muted">{about}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <InstallCard className="mt-8" />
    </>
  );
}
