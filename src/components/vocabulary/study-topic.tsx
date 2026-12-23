"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui";
import { api } from "@/lib/api";
import type { Cefr } from "@/generated/prisma/enums";
import { useAction } from "@/lib/use-action";

/** Puts the next new words of a topic into the review deck and opens it. */
export function StudyTopicButton({ category, level, count }: { category: string; level?: Cefr; count: number }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <div className="space-y-2">
      <Button busy={busy} onClick={() => void run(async () => {
        await api("/api/vocabulary/study", { body: { category, level } });
        router.push("/vocabulary/review");
      })}>ისწავლე {count} ახალი სიტყვა</Button>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
