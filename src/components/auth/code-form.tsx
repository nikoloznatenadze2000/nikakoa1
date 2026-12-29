"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui";
import { api } from "@/lib/api";
import { CODE_LENGTH, isEmail } from "@/lib/contact";
import { useAction } from "@/lib/use-action";

const RESEND_SECONDS = 45;

/** What the server answers when it has sent a code. */
export interface SentCode { confirm: string; sentTo: string }

/** The step after a code was sent. The parent decides what happens once it is right. With `reset` it also asks for the new password. */
export function CodeForm({ sent, reset = false, onDone, onBack, heading }: { sent: SentCode; reset?: boolean; onDone: () => void; onBack: () => void; heading?: ReactNode }) {
  const { busy, error, run } = useAction();
  const resend = useAction();
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [again, setAgain] = useState(false);
  const byEmail = isEmail(sent.sentTo);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => api(reset ? "/api/auth/reset/confirm" : "/api/auth/confirm", { body: { ...values, id: sent.confirm } }))) onDone();
  }
  async function sendAgain() {
    setAgain(false);
    if (!(await resend.run(() => api("/api/auth/resend", { body: { id: sent.confirm } })))) return;
    setAgain(true);
    setWait(RESEND_SECONDS);
  }
  const problem = error ?? resend.error;
  return (
    <form method="post" onSubmit={submit} className="space-y-5">
      {heading}
      <p>{CODE_LENGTH}-ნიშნა კოდი გამოგიგზავნეთ {byEmail ? "ელფოსტაზე" : "SMS-ით ნომერზე"} <strong className="break-words">{sent.sentTo}</strong>.{byEmail && " თუ წერილი არ ჩანს, ნახე სპამის საქაღალდეც."}</p>
      {problem && <Notice tone="bad">{problem.message}</Notice>}
      {again && !problem && <Notice tone="good">ახალი კოდი გაიგზავნა. ძველი აღარ მუშაობს.</Notice>}
      <Field label="კოდი">
        <Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\s*(\d\s*){6}" title={`${CODE_LENGTH} ციფრი`} maxLength={12} required autoFocus className="text-center text-2xl font-bold tracking-[0.3em]" />
      </Field>
      {reset && (
        <Field label="ახალი პაროლი" hint="მინიმუმ 8 სიმბოლო" error={error?.fields.password}>
          <Input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
        </Field>
      )}
      <Button type="submit" busy={busy} className="w-full">{reset ? "პაროლის შეცვლა" : "დადასტურება"}</Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>{byEmail ? "სხვა ელფოსტა" : "სხვა ნომერი"}</Button>
        <Button variant="ghost" size="sm" busy={resend.busy} disabled={wait > 0} onClick={sendAgain}>{wait > 0 ? `ახალი კოდი ${wait} წამში` : "კოდის ხელახლა გაგზავნა"}</Button>
      </div>
    </form>
  );
}
