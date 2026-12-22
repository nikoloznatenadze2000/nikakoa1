"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function AiPracticeCard({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const start = () => run(async () => {
    await api("/api/practice");
    router.push("/play?kind=AI_PRACTICE");
    await new Promise(() => {});
  });
  return (
    <section className="card flex flex-col p-5">
      <h2 className="text-xl font-bold">პერსონალური ვარჯიში</h2>
      <p className="mt-2 mb-5 text-muted">{enabled ? "AI შექმნის ახალ სავარჯიშოებს შენი ბოლო შეცდომების მიხედვით." : "იმუშავებს, როცა საიტზე AI ჩაირთვება."}</p>
      {error && <p role="alert" className="mb-3 text-bad">{error.message}</p>}
      <Button className="mt-auto self-start" busy={busy} disabled={!enabled} onClick={start}>შექმნა და დაწყება</Button>
    </section>
  );
}
