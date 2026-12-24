"use client";

import { useRouter } from "next/navigation";
import { Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function StartMock({ paper }: { paper: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <div className="mt-6 space-y-3">
      {error && <Notice tone="bad">{error.message}</Notice>}
      <Button size="lg" busy={busy} onClick={() => run(async () => { await api("/api/exam/mock", { body: { paper } }); router.refresh(); })}>დაწყება</Button>
    </div>
  );
}
