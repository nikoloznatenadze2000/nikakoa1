"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Accent, Cefr, LearningGoal } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Notice, Select } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { GOAL_ORDER, GOALS } from "@/lib/goals";
import { CEFR_KA, CEFR_ORDER } from "@/lib/labels";
import { useAction } from "@/lib/use-action";

interface ProfileValues {
  displayName: string;
  currentLevel: Cefr;
  goal: LearningGoal | null;
  accent: Accent;
  timezone: string;
  dailyGoalXp: number;
  weeklyGoalDays: number;
  showOnLeaderboard: boolean;
}
const DAILY_GOALS = [[20, "მსუბუქი"], [50, "ჩვეულებრივი"], [100, "სერიოზული"], [200, "ინტენსიური"]] as const;

export function ProfileForm({ initial, timezones }: { initial: ProfileValues; timezones: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = { ...Object.fromEntries(form), dailyGoalXp: Number(form.get("dailyGoalXp")), weeklyGoalDays: Number(form.get("weeklyGoalDays")), showOnLeaderboard: form.get("showOnLeaderboard") === "on" };
    if (await run(() => api("/api/profile", { method: "PATCH", body }))) {
      toast("ცვლილებები შენახულია");
      router.refresh();
    }
  }
  return (
    <form onSubmit={submit} className="card grid gap-5 p-5 sm:grid-cols-2">
      <Field label="სახელი" error={error?.fields.displayName}><Input name="displayName" defaultValue={initial.displayName} required minLength={2} maxLength={40} /></Field>
      <Field label="ინგლისურის დონე"><Select name="currentLevel" defaultValue={initial.currentLevel}>{CEFR_ORDER.map((c) => <option key={c} value={c}>{c}: {CEFR_KA[c]}</option>)}</Select></Field>
      <Field label="რისთვის სწავლობ?"><Select name="goal" defaultValue={initial.goal ?? ""}>{initial.goal === null && <option value="" disabled>აირჩიე</option>}{GOAL_ORDER.map((g) => <option key={g} value={g}>{GOALS[g].titleKa}</option>)}</Select></Field>
      <Field label="დღის მიზანი"><Select name="dailyGoalXp" defaultValue={initial.dailyGoalXp}>{DAILY_GOALS.map(([xp, name]) => <option key={xp} value={xp}>{name}: {xp} XP</option>)}</Select></Field>
      <Field label="კვირის მიზანი"><Select name="weeklyGoalDays" defaultValue={initial.weeklyGoalDays}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} დღე</option>)}</Select></Field>
      <Field label="აქცენტი"><Select name="accent" defaultValue={initial.accent}><option value="US">ამერიკული</option><option value="GB">ბრიტანული</option></Select></Field>
      <Field label="დროის სარტყელი"><Select name="timezone" defaultValue={initial.timezone}>{[...new Set([initial.timezone, ...timezones])].map((t) => <option key={t}>{t}</option>)}</Select></Field>
      <div className="sm:col-span-2"><Checkbox name="showOnLeaderboard" defaultChecked={initial.showOnLeaderboard} label="გამოვჩნდე კვირის რეიტინგში" /></div>
      {error && Object.keys(error.fields).length === 0 && <div className="sm:col-span-2"><Notice tone="bad">{error.message}</Notice></div>}
      <Button type="submit" busy={busy} className="sm:justify-self-start">შენახვა</Button>
    </form>
  );
}

export function PasswordForm() {
  const toast = useToast();
  const { busy, error, run } = useAction();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await run(() => api("/api/auth/password", { body: Object.fromEntries(new FormData(form)) }))) {
      form.reset();
      toast("პაროლი შეიცვალა. სხვა მოწყობილობებზე სესიები დასრულდა.");
    }
  }
  return (
    <form onSubmit={submit} className="card grid gap-5 p-5 sm:grid-cols-2">
      <Field label="მიმდინარე პაროლი" error={error?.fields.current}><Input name="current" type="password" autoComplete="current-password" required /></Field>
      <Field label="ახალი პაროლი" hint="მინიმუმ 8 სიმბოლო" error={error?.fields.next}><Input name="next" type="password" autoComplete="new-password" required minLength={8} /></Field>
      {error && Object.keys(error.fields).length === 0 && <div className="sm:col-span-2"><Notice tone="bad">{error.message}</Notice></div>}
      <Button type="submit" busy={busy} className="sm:justify-self-start">პაროლის შეცვლა</Button>
    </form>
  );
}

export function DeleteAccountForm() {
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  const [open, setOpen] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await run(() => api("/api/profile", { method: "DELETE", body: Object.fromEntries(new FormData(event.currentTarget)) }))) {
      toast("ანგარიში წაიშალა");
      router.replace("/");
      router.refresh();
    }
  }
  return (
    <div className="card space-y-4 p-5">
      <p>წაიშლება ანგარიში, პროგრესი, ნაწერები და AI საუბრები. დაბრუნება შეუძლებელია.</p>
      {open ? (
        <form onSubmit={submit} className="grid gap-5 sm:max-w-sm">
          <Field label="დასადასტურებლად შეიყვანე პაროლი"><Input name="password" type="password" autoComplete="current-password" required autoFocus /></Field>
          {error && <Notice tone="bad">{error.message}</Notice>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="danger" busy={busy}>სამუდამოდ წაშლა</Button>
            <Button variant="secondary" disabled={busy} onClick={() => setOpen(false)}>გაუქმება</Button>
          </div>
        </form>
      ) : <Button variant="danger" onClick={() => setOpen(true)}>ანგარიშის წაშლა</Button>}
    </div>
  );
}
