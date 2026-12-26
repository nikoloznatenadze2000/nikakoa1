"use client";

import { CreditCard } from "lucide-react";
import { useState } from "react";
import { Checkbox, Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

export function Checkout({ price }: { price: string }) {
  const [agreed, setAgreed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { busy, error, run } = useAction();

  async function pay() {
    const order = await run(() => api<{ url: string }>("/api/payments/checkout", { body: { agreed } }));
    if (!order) return;
    setLeaving(true);
    window.location.assign(order.url);
  }
  return (
    <div className="space-y-3">
      <Checkbox label={`ვეთანხმები, რომ ყოველთვე ${price} ჩამომეჭრას, სანამ განახლებას გავაუქმებ`} checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
      <Button size="lg" className="w-full" busy={busy || leaving} disabled={!agreed} onClick={pay}><CreditCard className="size-5" aria-hidden />გადახდა Apple Pay-ით ან ბარათით</Button>
      <p className="text-sm text-muted">გადაიხდი საქართველოს ბანკის დაცულ გვერდზე. ბარათის მონაცემებს ჩვენ ვერ ვხედავთ და არ ვინახავთ. Apple Pay ჩანს iPhone-სა და სხვა მოწყობილობებზე, სადაც ის ჩართულია.</p>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
