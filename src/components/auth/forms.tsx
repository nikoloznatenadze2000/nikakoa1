"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CodeForm, type SentCode } from "@/components/auth/code-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice, Select } from "@/components/ui";
import { api } from "@/lib/api";
import { GOAL_ORDER, GOALS } from "@/lib/goals";
import { CEFR_KA, CEFR_ORDER } from "@/lib/labels";
import { useAction } from "@/lib/use-action";

/** Chosen by learners who want the placement test to decide. */
const UNSURE = "UNSURE";

/** Whoever came from a friend's invitation goes back to it once signed in. */
export const withInvite = (path: string, invite?: string) => (invite ? `${path}?invite=${invite}` : path);

function useAuthForm(path: string, invite?: string) {
  const router = useRouter();
  const action = useAction();
  const [sent, setSent] = useState<SentCode | null>(null);
  const [unsure, setUnsure] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { currentLevel, goal, ...values } = Object.fromEntries(new FormData(event.currentTarget));
    const unsure = currentLevel === UNSURE;
    const result = await action.run(() => api<Partial<SentCode>>(path, { body: { ...values, ...(!unsure && currentLevel ? { currentLevel } : {}), ...(goal ? { goal } : {}), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } }));
    if (!result) return;
    setUnsure(unsure);
    if (result.confirm && result.sentTo) return setSent({ confirm: result.confirm, sentTo: result.sentTo });
    enter(unsure);
  }
  function enter(unsure: boolean) {
    if (invite) return router.replace(`/invite/${invite}${unsure ? "?next=placement" : ""}`);
    if (unsure) return router.replace("/placement");
    router.replace("/learn");
    router.refresh();
  }
  return { ...action, submit, sent, back: () => setSent(null), confirmed: () => enter(unsure) };
}

export function LoginForm({ invite, byPhone, canReset }: { invite?: string; byPhone: boolean; canReset: boolean }) {
  const { busy, error, submit } = useAuthForm("/api/auth/login", invite);
  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <h1 className="text-3xl font-bold">შესვლა</h1>
      {error && Object.keys(error.fields).length === 0 && <Notice tone="bad">{error.message}</Notice>}
      <Field label={byPhone ? "ელფოსტა ან ტელეფონის ნომერი" : "ელფოსტა"} error={error?.fields.login}>
        <Input name="login" type={byPhone ? "text" : "email"} autoComplete="username" autoCapitalize="none" required />
      </Field>
      <Field label="პაროლი" error={error?.fields.password}>
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" busy={busy} className="w-full">შესვლა</Button>
      {canReset && <p><Link href={withInvite("/reset", invite)} className="font-semibold text-primary underline underline-offset-4">დაგავიწყდა პაროლი?</Link></p>}
      <p className="text-muted">
        ანგარიში არ გაქვს? <Link href={withInvite("/register", invite)} className="font-semibold text-primary underline underline-offset-4">დარეგისტრირდი</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ invite, byPhone }: { invite?: string; byPhone: boolean }) {
  const { busy, error, submit, sent, back, confirmed } = useAuthForm("/api/auth/register", invite);
  const [phone, setPhone] = useState(false);
  return (
    <>
      {sent && <CodeForm sent={sent} onDone={confirmed} onBack={back} heading={<h1 className="text-3xl font-bold">{phone ? "დაადასტურე ნომერი" : "დაადასტურე ელფოსტა"}</h1>} />}
      {/* Stays in the page, so that going back finds everything as it was typed. */}
      <form method="post" onSubmit={submit} hidden={sent !== null} className="space-y-5">
        <h1 className="text-3xl font-bold">რეგისტრაცია</h1>
        {error && Object.keys(error.fields).length === 0 && <Notice tone="bad">{error.message}</Notice>}
        <Field label="სახელი" error={error?.fields.displayName}>
          <Input name="displayName" autoComplete="given-name" required minLength={2} maxLength={40} />
        </Field>
        {byPhone && (
          <fieldset className="grid grid-cols-2 gap-1 rounded-[10px] bg-sunken p-1">
            <legend className="sr-only">რით დარეგისტრირდები?</legend>
            {([[false, "ელფოსტით"], [true, "ნომრით"]] as const).map(([value, label]) => (
              <label key={label} className="flex min-h-10 cursor-pointer items-center justify-center rounded-lg font-medium text-muted has-checked:bg-surface has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-primary">
                <input type="radio" checked={phone === value} onChange={() => setPhone(value)} className="sr-only" />
                {label}
              </label>
            ))}
          </fieldset>
        )}
        {phone ? (
          <Field key="phone" label="ტელეფონის ნომერი" hint="ქართული მობილური. კოდს SMS-ით გამოგიგზავნით." error={error?.fields.phone}>
            <Input name="phone" type="tel" autoComplete="tel" placeholder="555 12 34 56" required />
          </Field>
        ) : (
          <Field key="email" label="ელფოსტა" error={error?.fields.email}>
            <Input name="email" type="email" autoComplete="email" required />
          </Field>
        )}
        <Field label="პაროლი" hint="მინიმუმ 8 სიმბოლო" error={error?.fields.password}>
          <Input name="password" type="password" autoComplete="new-password" required minLength={8} />
        </Field>
        <Field label="შენი დონე" hint="შეცვლა ყოველთვის შეგიძლია.">
          <Select name="currentLevel" defaultValue={UNSURE}>
            <option value={UNSURE}>არ ვიცი, მოკლე ტესტით გავიგებ</option>
            {CEFR_ORDER.map((c) => <option key={c} value={c}>{c}: {CEFR_KA[c]}</option>)}
          </Select>
        </Field>
        <Field label="რისთვის სწავლობ?" hint="ამის მიხედვით შეგირჩევთ თემებს.">
          <Select name="goal">
            <option value="">მერე ავირჩევ</option>
            {GOAL_ORDER.map((g) => <option key={g} value={g}>{GOALS[g].titleKa}</option>)}
          </Select>
        </Field>
        <Button type="submit" busy={busy} className="w-full">ანგარიშის შექმნა</Button>
        <p className="text-sm text-muted">რა მონაცემებს ვინახავთ: <Link href="/privacy" className="underline underline-offset-4">კონფიდენციალურობის პოლიტიკა</Link></p>
        <p className="text-muted">
          უკვე გაქვს ანგარიში? <Link href={withInvite("/login", invite)} className="font-semibold text-primary underline underline-offset-4">შედი</Link>
        </p>
      </form>
    </>
  );
}
