"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice, Select } from "@/components/ui";
import { api } from "@/lib/api";
import { GOAL_ORDER, GOALS } from "@/lib/goals";
import { CEFR_KA, CEFR_ORDER } from "@/lib/labels";
import { useAction } from "@/lib/use-action";

/** Chosen by learners who want the placement test to decide. */
const UNSURE = "UNSURE";

/** Whoever came from a friend's invitation goes back to it once signed in. */
const withInvite = (path: string, invite?: string) => (invite ? `${path}?invite=${invite}` : path);

function useAuthForm(path: string, invite?: string) {
  const router = useRouter();
  const action = useAction();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { currentLevel, goal, ...values } = Object.fromEntries(new FormData(event.currentTarget));
    const unsure = currentLevel === UNSURE;
    const done = await action.run(() => api(path, { body: { ...values, ...(!unsure && currentLevel ? { currentLevel } : {}), ...(goal ? { goal } : {}), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } }));
    if (!done) return;
    if (invite) return router.replace(`/invite/${invite}${unsure ? "?next=placement" : ""}`);
    if (unsure) return router.replace("/placement");
    router.replace("/learn");
    router.refresh();
  }
  return { ...action, submit };
}

export function LoginForm({ invite }: { invite?: string }) {
  const { busy, error, submit } = useAuthForm("/api/auth/login", invite);
  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <h1 className="text-3xl font-bold">შესვლა</h1>
      {error && Object.keys(error.fields).length === 0 && <Notice tone="bad">{error.message}</Notice>}
      <Field label="ელფოსტა" error={error?.fields.email}>
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="პაროლი" error={error?.fields.password}>
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" busy={busy} className="w-full">შესვლა</Button>
      <p className="text-muted">
        ანგარიში არ გაქვს? <Link href={withInvite("/register", invite)} className="font-semibold text-primary underline underline-offset-4">დარეგისტრირდი</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ invite }: { invite?: string }) {
  const { busy, error, submit } = useAuthForm("/api/auth/register", invite);
  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      <h1 className="text-3xl font-bold">რეგისტრაცია</h1>
      {error && Object.keys(error.fields).length === 0 && <Notice tone="bad">{error.message}</Notice>}
      <Field label="სახელი" error={error?.fields.displayName}>
        <Input name="displayName" autoComplete="given-name" required minLength={2} maxLength={40} />
      </Field>
      <Field label="ელფოსტა" error={error?.fields.email}>
        <Input name="email" type="email" autoComplete="email" required />
      </Field>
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
  );
}
