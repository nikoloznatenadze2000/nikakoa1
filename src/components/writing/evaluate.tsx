"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

/** Starts the evaluation as soon as the page opens; the text itself is already saved. */
export function EvaluateWriting({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { error, run } = useAction();
  const started = useRef(false);
  const evaluate = useCallback(
    () => run(async () => {
      const { achievements } = await api<{ achievements: { titleKa: string }[] }>(`/api/writing/${id}/evaluate`);
      for (const badge of achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
      router.refresh();
    }),
    [id, router, run, toast],
  );
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void evaluate();
  }, [evaluate]);

  if (error) return <div className="space-y-3"><Notice tone="bad">{error.message}</Notice><Button onClick={evaluate}>სცადე თავიდან</Button></div>;
  return <div role="status" className="card flex items-center gap-4 p-6"><span aria-hidden className="size-6 animate-spin rounded-full border-3 border-primary border-t-transparent" /><p>AI კითხულობს შენს ტექსტს. ჩვეულებრივ ნახევარ წუთამდე სჭირდება.</p></div>;
}
