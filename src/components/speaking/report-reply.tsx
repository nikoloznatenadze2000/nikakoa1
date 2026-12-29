"use client";

import { Flag } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { api, type ApiError } from "@/lib/api";

/** Lets the learner flag an unsuitable AI answer. Google Play asks this of every app with an AI chat. */
export function ReportReply({ sessionId, text }: { sessionId: string; text: string }) {
  const toast = useToast();
  const [sent, setSent] = useState(false);
  async function report() {
    setSent(true);
    try {
      await api(`/api/speaking/${sessionId}/report`, { body: { text } });
      toast("გმადლობთ. ამ პასუხს შევამოწმებთ.");
    } catch (error) {
      setSent(false);
      toast((error as ApiError).message, "bad");
    }
  }
  return (
    <button type="button" onClick={report} disabled={sent} className="flex min-h-11 items-center gap-1.5 text-sm text-muted underline-offset-4 hover:underline disabled:no-underline">
      <Flag className={`size-4 ${sent ? "fill-current" : ""}`} aria-hidden />{sent ? "შეტყობინება გაგზავნილია" : "შეუფერებელი პასუხია"}
    </button>
  );
}
