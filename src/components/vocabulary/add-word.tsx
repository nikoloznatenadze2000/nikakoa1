"use client";

import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function AddWordForm() {
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (await run(() => api("/api/vocabulary", { body }))) {
      form.current?.reset();
      toast("სიტყვა დაემატა");
      router.refresh();
    }
  }
  return (
    <details className="card">
      <summary className="p-4 font-semibold">დაამატე საკუთარი სიტყვა</summary>
      <form ref={form} onSubmit={submit} className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
        <Field label="სიტყვა ინგლისურად" error={error?.fields.word}><Input name="word" required maxLength={80} lang="en" /></Field>
        <Field label="თარგმანი" error={error?.fields.translationKa}><Input name="translationKa" required maxLength={120} /></Field>
        <div className="sm:col-span-2"><Field label="მაგალითი (სურვილისამებრ)"><Input name="exampleEn" maxLength={300} lang="en" /></Field></div>
        {error && Object.keys(error.fields).length === 0 && <div className="sm:col-span-2"><Notice tone="bad">{error.message}</Notice></div>}
        <Button type="submit" busy={busy} className="sm:justify-self-start">დამატება</Button>
      </form>
    </details>
  );
}
