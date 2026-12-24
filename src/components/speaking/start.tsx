"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { SpeakingMode } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

function useStart() {
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useAction();
  const start = (body: { mode: SpeakingMode; scenarioId?: string; topic?: string }) =>
    run(async () => {
      try {
        const { id } = await api<{ id: string }>("/api/speaking", { body });
        router.push(`/speaking/${id}/live`);
        await new Promise(() => {});
      } catch (e) {
        toast((e as Error).message, "bad");
      }
    });
  return { busy, start };
}

export function ScenarioButton({ id, mode, emoji, title, disabled }: { id: string; mode: SpeakingMode; emoji: string; title: string; disabled: boolean }) {
  const { busy, start } = useStart();
  return (
    <button type="button" disabled={disabled || busy} aria-busy={busy} onClick={() => start({ mode, scenarioId: id })} className="card flex min-h-18 w-full items-center gap-4 p-4 text-left font-semibold transition-colors enabled:hover:border-primary disabled:opacity-55">
      <span aria-hidden className="text-3xl">{emoji}</span>
      {title}
      {busy && <span aria-hidden className="ml-auto size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />}
    </button>
  );
}

export function FreeTopicForm({ disabled }: { disabled: boolean }) {
  const { busy, start } = useStart();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void start({ mode: "FREE", topic: String(new FormData(event.currentTarget).get("topic")) });
  }
  return (
    <form onSubmit={submit} className="card flex flex-wrap items-end gap-3 p-4">
      <div className="min-w-56 flex-1"><Field label="რაზე გინდა ილაპარაკო?"><Input name="topic" required maxLength={200} disabled={disabled} placeholder="მაგალითად, საყვარელი ფილმები" /></Field></div>
      <Button type="submit" busy={busy} disabled={disabled}>საუბრის დაწყება</Button>
    </form>
  );
}
