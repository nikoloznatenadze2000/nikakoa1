import { Check } from "lucide-react";
import type { Metadata } from "next";
import { CancelRenewal } from "@/components/premium/cancel-renewal";
import { Checkout } from "@/components/premium/checkout";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { formatDay, localDay } from "@/lib/dates";
import { formatGel, PAYMENT_STATUS } from "@/lib/money";
import { PLAN_POINTS } from "@/lib/plan-points";
import { requireUser } from "@/server/auth/session";
import { bankConfigured } from "@/server/bog";
import { listPayments, premiumPrice } from "@/server/services/payments";

export const metadata: Metadata = { title: "პრემიუმი" };

const TONE = { PAID: "good", FAILED: "bad", REFUNDED: "neutral", PENDING: "saffron" } as const;
const METHOD: Record<string, string> = { apple_pay: "Apple Pay", google_pay: "Google Pay", card: "ბარათი" };
const methodName = (method: string | null, card: string | null) => [method && (METHOD[method] ?? method), card && `•••• ${card}`].filter(Boolean).join(" ");

export default async function PremiumPage() {
  const user = await requireUser();
  const { subscription: sub, tier } = user;
  const payments = await listPayments(user.id);
  const day = (date: Date) => formatDay(localDay(user.profile.timezone, date));
  const isPremium = tier === "PREMIUM";
  const until = isPremium && sub?.currentPeriodEnd ? day(sub.currentPeriodEnd) : null;
  const price = formatGel(premiumPrice());
  // The bank repeats the sum the learner first agreed to, even after the price changes.
  const lastPaid = payments.find((p) => p.status === "PAID");
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <PageHeader title="პრემიუმი">ყველა დონე და მეტი საუბარი AI მასწავლებელთან.</PageHeader>
      <article className="card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-3xl font-bold tabular-nums">{price}<span className="text-base font-medium text-muted"> თვეში</span></p>
          {isPremium && <Badge tone="good">ჩართულია</Badge>}
        </div>
        <ul className="space-y-2">{PLAN_POINTS.PREMIUM.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-good" aria-hidden />{x}</li>)}</ul>
        {isPremium && !until && <Notice tone="good">პრემიუმი უვადოდ გაქვს ჩართული. გადახდა არ არის საჭირო.</Notice>}
        {sub?.nextChargeAt ? (
          <div className="space-y-4 border-t border-line pt-5">
            {sub.failedCharges > 0
              ? <Notice tone="bad">ბარათიდან თანხა ვერ ჩამოიჭრა. ხელახლა {day(sub.nextChargeAt)}-ს ვცდით. შეამოწმე, რომ ბარათზე საკმარისი თანხაა. სხვა ბარათის დასამატებლად განახლება გააუქმე და თავიდან გადაიხადე.</Notice>
              : <p>შემდეგი გადახდა: <strong>{day(sub.nextChargeAt)}</strong>{lastPaid && `, ${formatGel(lastPaid.amount)}`}{methodName(lastPaid?.method ?? null, sub.cardLabel) && ` (${methodName(lastPaid?.method ?? null, sub.cardLabel)})`}</p>}
            <CancelRenewal until={until ?? day(new Date())} />
          </div>
        ) : (!isPremium || until) && (
          <div className="space-y-4 border-t border-line pt-5">
            {until && <Notice>პრემიუმი {until}-მდე გაქვს და თავისით არ განახლდება. თუ ახლა გადაიხდი, ამ დღეს ერთი თვე დაემატება.</Notice>}
            {bankConfigured() ? <Checkout price={price} /> : <p className="text-muted">ონლაინ გადახდა ჯერ არ არის ჩართული. პრემიუმს ამ ეტაპზე ადმინისტრატორი რთავს.</p>}
          </div>
        )}
      </article>
      {payments.length > 0 && (
        <Section title="გადახდები">
          <ul className="card divide-y divide-line">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                <span>{day(p.createdAt)} <span className="text-muted">{methodName(p.method, p.cardLabel)}</span></span>
                <span className="flex items-center gap-3"><span className="font-semibold tabular-nums">{formatGel(p.amount)}</span><Badge tone={TONE[p.status]}>{PAYMENT_STATUS[p.status]}</Badge></span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
