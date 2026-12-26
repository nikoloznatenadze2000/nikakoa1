import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InstallCard } from "@/components/install/install-card";
import { AccountLinks } from "@/components/settings/account-links";
import { PasswordForm, ProfileForm } from "@/components/settings/forms";
import { Badge, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { formatDay } from "@/lib/dates";
import { PLAN_POINTS } from "@/lib/plan-points";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "პროფილი და პარამეტრები" };

const PLAN_CARDS = [
  { tier: "FREE", name: "უფასო" },
  { tier: "PREMIUM", name: "პრემიუმი" },
] as const;

export default async function SettingsPage() {
  const user = await requireUser();
  const { profile, subscription } = user;
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PageHeader title="პროფილი და პარამეტრები">{user.email}</PageHeader>
      <AccountLinks isAdmin={user.role === "ADMIN"} />
      <InstallCard />
      <Section title="პროფილი და მიზნები" action={<Link href="/placement" className="font-medium text-primary underline-offset-4 hover:underline">შეამოწმე შენი დონე</Link>}>
        <ProfileForm initial={{ displayName: profile.displayName, currentLevel: profile.currentLevel, goal: profile.goal, accent: profile.accent, timezone: profile.timezone, dailyGoalXp: profile.dailyGoalXp, weeklyGoalDays: profile.weeklyGoalDays, showOnLeaderboard: profile.showOnLeaderboard }} timezones={Intl.supportedValuesOf("timeZone")} />
      </Section>
      <div id="plan" className="scroll-mt-20">
        <Section title="გეგმა">
          <div className="grid gap-4 sm:grid-cols-2">
            {PLAN_CARDS.map((p) => (
              <article key={p.tier} className={`card p-5 ${user.tier === p.tier ? "!border-2 !border-primary" : ""}`}>
                <div className="flex items-center justify-between"><h3 className="text-xl font-bold">{p.name}</h3>{user.tier === p.tier && <Badge tone="primary">შენი გეგმა</Badge>}</div>
                <ul className="mt-4 space-y-2">{PLAN_POINTS[p.tier].map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-good" aria-hidden />{x}</li>)}</ul>
                {p.tier === "PREMIUM" && user.tier === "PREMIUM" && subscription?.currentPeriodEnd && <p className="mt-4 text-muted">მოქმედებს {formatDay(subscription.currentPeriodEnd)}-მდე</p>}
              </article>
            ))}
          </div>
          <ButtonLink href="/premium" className="mt-4" variant={user.tier === "FREE" ? "primary" : "secondary"}>{user.tier === "FREE" ? "პრემიუმზე გადასვლა" : "პრემიუმის მართვა"}</ButtonLink>
        </Section>
      </div>
      <Section title="პაროლის შეცვლა"><PasswordForm /></Section>
    </div>
  );
}
