"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function CancelRenewal({ until }: { until: string }) {
  const [asking, setAsking] = useState(false);
  const { busy, error, run } = useAction();
  const router = useRouter();
  const toast = useToast();

  async function cancel() {
    if (!(await run(() => api("/api/payments/cancel")))) return;
    toast("განახლება გაუქმდა");
    setAsking(false);
    router.refresh();
  }
  if (!asking) return <Button variant="secondary" onClick={() => setAsking(true)}>განახლების გაუქმება</Button>;
  return (
    <div className="space-y-3">
      <p>ბარათი წაიშლება და თანხა აღარ ჩამოგეჭრება. პრემიუმი {until}-მდე დაგრჩება.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" busy={busy} onClick={cancel}>დიახ, გააუქმე</Button>
        <Button variant="secondary" disabled={busy} onClick={() => setAsking(false)}>არა, დატოვე</Button>
      </div>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
