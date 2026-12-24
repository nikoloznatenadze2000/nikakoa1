"use client";

import { useRouter } from "next/navigation";
import { Field, Input, Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useAction } from "@/lib/use-action";

/** The learner's own invitation link: share it, copy it or replace it. */
export function InviteLink({ url }: { url: string }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();

  async function share() {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      // Closing the share sheet rejects; there is nothing to report.
      await navigator.share({ title: "LinguaPro", text: "ისწავლე ინგლისური ჩემთან ერთად", url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("ბმული დაკოპირებულია");
    } catch {
      toast("ვერ დაკოპირდა. მონიშნე ბმული და დააკოპირე ხელით.", "bad");
    }
  }
  const replace = () =>
    run(async () => {
      await api("/api/friends/link");
      router.refresh();
      toast("ახალი ბმული მზადაა, ძველი აღარ მუშაობს");
    });

  return (
    <div className="card space-y-3 p-5">
      <Field label="შენი მოწვევის ბმული" hint="გაუგზავნე მხოლოდ მას, ვისაც იცნობ. ბმულით შენი სახელი ჩანს, დამატების შემდეგ კი შენი დონე და კვირის XP."><Input readOnly value={url} onFocus={(e) => e.currentTarget.select()} /></Field>
      <div className="flex flex-wrap gap-3">
        <Button onClick={share}>ბმულის გაგზავნა</Button>
        <Button variant="ghost" onClick={replace} busy={busy}>ახალი ბმული</Button>
      </div>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
