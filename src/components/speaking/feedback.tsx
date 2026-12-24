import { Mic } from "lucide-react";
import { SayButton } from "@/components/audio/say-button";
import type { TurnFeedback } from "@/lib/speaking";

export type PracticeResult = "right" | "wrong" | "unheard";

/** The tutor speaks only English, so what is said in Georgian is read here. */
export function GeorgianHelp({ text }: { text: string }) {
  return <p lang="ka" className="mt-3 rounded-[10px] bg-primary-soft p-3 text-[17px] leading-relaxed whitespace-pre-line text-ink">{text}</p>;
}

/** What to fix in one message. In a live talk each word can be tried again on the spot. */
export function FeedbackNotes({ feedback, practice }: { feedback: TurnFeedback; practice?: { start: (word: string) => void; disabled: boolean; active: string | null; results: Record<string, PracticeResult> } }) {
  const pronunciation = feedback.pronunciation ?? [];
  if (feedback.corrections.length === 0 && !feedback.betterPhrase && pronunciation.length === 0) return null;
  return (
    <div className="mt-2 space-y-3 rounded-[10px] bg-saffron-soft p-3 text-left text-[15px] text-ink">
      {pronunciation.length > 0 && (
        <div>
          <p className="font-semibold">წარმოთქმა:</p>
          <ul className="mt-1 space-y-2">
            {pronunciation.map((p) => {
              const result = practice?.results[p.word];
              return (
                <li key={p.word} className="rounded-[10px] bg-surface p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p lang="en"><strong className="text-lg">{p.word}</strong> <span className="text-muted">/{p.ipa}/</span></p>
                    {practice ? (
                      <button type="button" disabled={practice.disabled} onClick={() => practice.start(p.word)} aria-label={`მოუსმინე და გაიმეორე: ${p.word}`} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 font-semibold text-on-primary disabled:opacity-50"><Mic className="size-4" aria-hidden />გაიმეორე</button>
                    ) : <SayButton text={p.word} />}
                  </div>
                  {p.heardAs && <p>გავიგე: <span lang="en" className="text-bad">{p.heardAs}</span></p>}
                  <p>{p.tipKa}</p>
                  {practice?.active === p.word && <p role="status" className="mt-1 font-semibold text-primary">მოუსმინე და მერე თქვი…</p>}
                  {practice?.active !== p.word && result === "right" && <p role="status" className="mt-1 font-semibold text-good">სწორად თქვი!</p>}
                  {practice?.active !== p.word && result === "wrong" && <p role="status" className="mt-1 font-semibold text-bad">ჯერ სხვანაირად ისმის. სცადე კიდევ ერთხელ.</p>}
                  {practice?.active !== p.word && result === "unheard" && <p role="status" className="mt-1 font-semibold">ხმა ვერ გავიგე. სცადე კიდევ ერთხელ.</p>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {feedback.corrections.map((c, i) => (
        <div key={i}><p lang="en"><s className="text-bad">{c.original}</s> <strong className="text-good">{c.corrected}</strong></p><p>{c.explanationKa}</p></div>
      ))}
      {feedback.betterPhrase && <div><p className="font-semibold">უფრო ბუნებრივად:</p><p lang="en">{feedback.betterPhrase.text}</p><p className="text-muted">{feedback.betterPhrase.noteKa}</p></div>}
    </div>
  );
}
