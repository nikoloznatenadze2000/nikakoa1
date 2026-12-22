"use client";

import { Mic, Send, Square, Volume2, VolumeX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { SayButton } from "@/components/audio/say-button";
import { useSpeech, useSpeechInput } from "@/components/speech/speech-provider";
import { Button } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import type { TurnFeedback } from "@/lib/speaking";
import { useAction } from "@/lib/use-action";

export interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  text: string;
  feedback: TurnFeedback | null;
}

const MIN_TURNS = 2;

function FeedbackNotes({ feedback }: { feedback: TurnFeedback }) {
  if (feedback.corrections.length === 0 && !feedback.betterPhrase) return null;
  return (
    <div className="mt-2 space-y-3 rounded-[10px] bg-saffron-soft p-3 text-left text-[15px] text-ink">
      {feedback.corrections.map((c, i) => (
        <div key={i}><p lang="en"><s className="text-bad">{c.original}</s> <strong className="text-good">{c.corrected}</strong></p><p>{c.explanationKa}</p></div>
      ))}
      {feedback.betterPhrase && <div><p className="font-semibold">უფრო ბუნებრივად:</p><p lang="en">{feedback.betterPhrase.text}</p><p className="text-muted">{feedback.betterPhrase.noteKa}</p></div>}
    </div>
  );
}

export function Conversation({ sessionId, initial, finished }: { sessionId: string; initial: ChatMessage[]; finished: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const { speak, stop } = useSpeech();
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [spoken, setSpoken] = useState(false);
  const [voice, setVoice] = useState(true);
  const send = useAction();
  const end = useAction();
  const bottom = useRef<HTMLDivElement>(null);
  const turns = messages.filter((m) => m.role === "USER").length;

  const submit = useCallback(
    (value: string, bySpeech: boolean) => {
      const message = value.trim();
      if (!message) return;
      const tempId = `local-${Date.now()}`;
      setMessages((all) => [...all, { id: tempId, role: "USER", text: message, feedback: null }]);
      setText("");
      setSpoken(false);
      void send.run(async () => {
        try {
          const { reply, feedback } = await api<{ reply: string; feedback: TurnFeedback }>(`/api/speaking/${sessionId}/turn`, { body: { text: message, spoken: bySpeech } });
          setMessages((all) => [...all.map((m) => (m.id === tempId ? { ...m, feedback } : m)), { id: `${tempId}-reply`, role: "ASSISTANT", text: reply, feedback: null }]);
          if (voice) speak(reply).catch(() => {});
        } catch (e) {
          // Put the unsent message back so nothing has to be retyped.
          setMessages((all) => all.filter((m) => m.id !== tempId));
          setText(message);
          throw e;
        }
      });
    },
    [send, sessionId, speak, voice],
  );
  const mic = useSpeechInput((heard) => submit(heard, true));

  useEffect(() => {
    if (messages.length > initial.length) bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, initial.length]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    submit(text, spoken);
  }
  function finish() {
    stop();
    void end.run(async () => {
      const { achievements } = await api<{ achievements: { titleKa: string }[] }>(`/api/speaking/${sessionId}/finish`);
      for (const badge of achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
      router.refresh();
      window.scrollTo({ top: 0 });
    });
  }
  function toggleVoice() {
    if (voice) stop();
    setVoice(!voice);
  }

  const listening = mic.state === "listening";
  return (
    <div>
      {!finished && (
        <div className="mb-4 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={toggleVoice} aria-pressed={voice}>{voice ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}{voice ? "ხმა ჩართულია" : "ხმა გამორთულია"}</Button>
          <Button variant="secondary" size="sm" busy={end.busy} disabled={turns < MIN_TURNS || send.busy} onClick={finish}>დასრულება და შეფასება</Button>
        </div>
      )}
      <ol className="space-y-4" aria-live="polite">
        {messages.map((m) => (
          <li key={m.id} className={m.role === "USER" ? "ml-auto w-fit max-w-[85%]" : "w-fit max-w-[90%]"}>
            {m.role === "USER" ? (
              <><p lang="en" className="ml-auto w-fit rounded-[14px] rounded-br-sm bg-primary px-4 py-2.5 text-[17px] text-on-primary">{m.text}</p>{m.feedback && <FeedbackNotes feedback={m.feedback} />}</>
            ) : (
              <div className="card flex items-start gap-1 rounded-bl-sm py-1.5 pr-1.5 pl-4"><p lang="en" className="py-1.5 text-[17px] leading-relaxed">{m.text}</p><SayButton text={m.text} /></div>
            )}
          </li>
        ))}
        {send.busy && <li role="status" className="text-muted">რეპეტიტორი ფიქრობს…</li>}
      </ol>
      <div ref={bottom} className="h-4" />

      {end.error && <Notice tone="bad">{end.error.message}</Notice>}
      {!finished && (
        <form onSubmit={onSubmit} className="sticky bottom-16 space-y-3 border-t border-line bg-bg py-4 lg:bottom-0">
          {send.error && <Notice tone="bad">{send.error.message}</Notice>}
          {mic.error && <Notice tone="bad">{mic.error}</Notice>}
          {listening && <p role="status" className="rounded-[10px] bg-primary-soft px-4 py-3" lang="en">{mic.interim || "…"}</p>}
          <div className="flex items-end gap-2">
            {mic.supported && (
              <button type="button" onClick={listening ? mic.stop : mic.start} disabled={send.busy || mic.state === "working"} aria-label={listening ? "დაასრულე და გაგზავნე" : "ილაპარაკე"} className={`grid size-13 shrink-0 place-items-center rounded-full disabled:opacity-50 ${listening ? "bg-bad text-surface" : "bg-saffron text-[#2b1a00]"}`}>
                {listening ? <Square className="size-5" aria-hidden /> : <Mic className="size-6" aria-hidden />}
              </button>
            )}
            <Textarea lang="en" rows={1} maxLength={1500} value={text} onChange={(e) => { setText(e.target.value); setSpoken(false); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) onSubmit(e); }} aria-label="შენი პასუხი" placeholder="დაწერე ან დააჭირე მიკროფონს" disabled={listening} className="min-h-13" />
            <Button type="submit" aria-label="გაგზავნა" disabled={!text.trim() || send.busy} className="min-h-13"><Send className="size-5" aria-hidden /></Button>
          </div>
          {!mic.supported && <p className="text-sm text-muted">ეს ბრაუზერი მეტყველებას ვერ ამოიცნობს. წერით გაგრძელება შეგიძლია, ხმისთვის კი გამოიყენე Chrome, Edge ან Safari.</p>}
        </form>
      )}
    </div>
  );
}
