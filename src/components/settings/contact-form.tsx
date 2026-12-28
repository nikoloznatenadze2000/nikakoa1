"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CodeForm, type SentCode } from "@/components/auth/code-form";
import { Button } from "@/components/ui/button";
import { Badge, Field, Input, Notice } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

/** One way to sign in: shown as confirmed, or a small form that sends a code. */
export function ContactForm({ kind, value, confirmed, enabled }: { kind: "email" | "phone"; value: string | null; confirmed: boolean; enabled: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState<SentCode | null>(null);
  const label = kind === "email" ? "ელფოსტა" : "ტელეფონის ნომერი";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const result = await run(() => api<SentCode>("/api/profile/contact", { body }));
    if (result) setSent(result);
  }
  function done() {
    setSent(null);
    toast(`${label} დადასტურებულია`);
    router.refresh();
  }
  if (sent) return <CodeForm sent={sent} onDone={done} onBack={() => setSent(null)} />;
  if (confirmed || !enabled) {
    return (
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span><span className="block text-sm text-muted">{label}</span><span className="break-words">{value}</span></span>
        {confirmed && <Badge tone="good">დადასტურებულია</Badge>}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <Field label={label} hint={value ? "ჯერ დაუდასტურებელია. კოდს გამოგიგზავნით." : "დაამატე და ამითაც შეძლებ შესვლას."} error={error?.fields[kind]}>
        {kind === "email" ? <Input name="email" type="email" autoComplete="email" defaultValue={value ?? ""} required /> : <Input name="phone" type="tel" autoComplete="tel" placeholder="555 12 34 56" required />}
      </Field>
      {error && !error.fields[kind] && <Notice tone="bad">{error.message}</Notice>}
      <Button type="submit" variant="secondary" busy={busy}>კოდის გაგზავნა</Button>
    </form>
  );
}
