"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CodeForm, type SentCode } from "@/components/auth/code-form";
import { withInvite } from "@/components/auth/forms";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function ResetForm({ invite, byPhone }: { invite?: string; byPhone: boolean }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState<SentCode | null>(null);
  const heading = <h1 className="text-3xl font-bold">პაროლის აღდგენა</h1>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const login = new FormData(event.currentTarget).get("login");
    const result = await run(() => api<SentCode>("/api/auth/reset", { body: { login } }));
    if (result) setSent(result);
  }
  function enter() {
    router.replace(invite ? `/invite/${invite}` : "/learn");
    router.refresh();
  }
  return (
    <>
      {sent && <CodeForm reset sent={sent} onDone={enter} onBack={() => setSent(null)} heading={heading} />}
      <form method="post" onSubmit={submit} hidden={sent !== null} className="space-y-5">
        {heading}
        <p className="text-muted">შეიყვანე {byPhone ? "ელფოსტა ან ნომერი, რომლითაც" : "ელფოსტა, რომლითაც"} დარეგისტრირდი. კოდს გამოგიგზავნით და ახალ პაროლს დააყენებ.</p>
        {error && Object.keys(error.fields).length === 0 && <Notice tone="bad">{error.message}</Notice>}
        <Field label={byPhone ? "ელფოსტა ან ტელეფონის ნომერი" : "ელფოსტა"} error={error?.fields.login}>
          <Input name="login" type={byPhone ? "text" : "email"} autoComplete="username" autoCapitalize="none" required />
        </Field>
        <Button type="submit" busy={busy} className="w-full">კოდის გაგზავნა</Button>
        <p><Link href={withInvite("/login", invite)} className="font-semibold text-primary underline underline-offset-4">შესვლის გვერდზე დაბრუნება</Link></p>
      </form>
    </>
  );
}
