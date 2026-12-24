"use client";

import { useRouter } from "next/navigation";
import { Notice } from "@/components/ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function AcceptInvite({ code, next, skip }: { code: string; next: string; skip: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const accept = () =>
    run(async () => {
      await api("/api/friends", { body: { code } });
      router.replace(next);
      router.refresh();
    });
  return (
    <div className="space-y-4">
      {error && <Notice tone="bad">{error.message}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={accept} busy={busy}>მეგობრად დამატება</Button>
        <ButtonLink size="lg" variant="ghost" href={skip}>ახლა არა</ButtonLink>
      </div>
    </div>
  );
}
