"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function AiReport({ sessionId, initial, enabled }: { sessionId: string; initial: string | null; enabled: boolean }) {
  const [text, setText] = useState(initial);
  const { busy, error, run } = useAction();
  if (text) return <p className="rounded-[10px] bg-primary-soft p-4 leading-relaxed">{text}</p>;
  if (!enabled) return null;
  return (
    <div className="space-y-3">
      <Button variant="secondary" busy={busy} onClick={() => run(async () => setText((await api<{ reportKa: string }>(`/api/sessions/${sessionId}/report`)).reportKa))}>
        <Sparkles className="size-5" aria-hidden /> დეტალური AI ანალიზი
      </Button>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
