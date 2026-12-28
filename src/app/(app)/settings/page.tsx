import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { InstallCard } from "@/components/install/install-card";
import { AccountLinks } from "@/components/settings/account-links";
import { ContactForm } from "@/components/settings/contact-form";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/settings/forms";
import { Badge, PageHeader, Section } from "@/components/ui";
import { contacts, formatPhone } from "@/lib/contact";
import { formatDay } from "@/lib/dates";
import { HEART_MINUTES, MAX_HEARTS } from "@/lib/hearts";
import { PLANS } from "@/lib/plans";
import { requireUser } from "@/server/auth/session";
import { emailEnabled, smsEnabled } from "@/server/messages";

export const metadata: Metadata = { title: "პროფილი და პარამეტრები" };

const FREE = PLANS.FREE;
const PREMIUM = PLANS.PREMIUM;
const PLAN_CARDS = [
  { tier: "FREE", name: "უფასო", points: [`დღეში ${FREE.lessonsPerDay} გაკვეთილი`, `${MAX_HEARTS} გული, ყოველ ${HEART_MINUTES} წუთში ერთი ბრუნდება`, "დონეები A1-დან B1-მდე", "ლექსიკა და ძირითადი გრამატიკა", `დღეში ${FREE.aiSessionsPerDay} AI საუბარი და ${FREE.aiReviewsPerDay} AI შეფასება`] },
  { tier: "PREMIUM", name: "პრემიუმი", points: ["შეუზღუდავი გაკვეთილები და გულები", "ყველა დონე A1-დან C2-მდე", "მოსმენის სრული ბიბლიოთეკა და რთული გრამატიკა", `დღეში ${PREMIUM.aiSessionsPerDay}-მდე AI საუბარი და ${PREMIUM.aiReviewsPerDay}-მდე შეფასება`, "დეტალური ანალიტიკა"] },
] as const;

export default async function SettingsPage() {
  const user = await requireUser();
  const { profile, subscription } = user;
  const showEmail = Boolean(user.email) || emailEnabled();
  const showPhone = Boolean(user.phone) || smsEnabled();
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PageHeader title="პროფილი და პარამეტრები">{contacts(user)}</PageHeader>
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
                <ul className="mt-4 space-y-2">{p.points.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-good" aria-hidden />{x}</li>)}</ul>
                {p.tier === "PREMIUM" && user.tier === "PREMIUM" && subscription?.currentPeriodEnd && <p className="mt-4 text-muted">მოქმედებს {formatDay(subscription.currentPeriodEnd)}-მდე</p>}
              </article>
            ))}
          </div>
          {user.tier === "FREE" && <p className="mt-3 text-muted">ონლაინ გადახდა ჯერ არ არის ჩართული. პრემიუმს ამ ეტაპზე ადმინისტრატორი რთავს.</p>}
        </Section>
      </div>
      <Section title="შესვლის მონაცემები">
        <div className="card grid gap-6 p-5 sm:grid-cols-2">
          {showEmail && <ContactForm kind="email" value={user.email} confirmed={user.emailConfirmed} enabled={emailEnabled()} />}
          {showPhone && <ContactForm kind="phone" value={user.phone && formatPhone(user.phone)} confirmed={user.phone !== null} enabled={smsEnabled()} />}
        </div>
      </Section>
      <Section title="პაროლის შეცვლა"><PasswordForm /></Section>
      {user.role !== "ADMIN" && <div id="delete" className="scroll-mt-20"><Section title="ანგარიშის წაშლა"><DeleteAccountForm /></Section></div>}
      <p><Link href="/privacy" className="text-primary underline underline-offset-4">კონფიდენციალურობის პოლიტიკა</Link></p>
    </div>
  );
}
