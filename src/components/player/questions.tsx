"use client";

import { Check, Mic, Square, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { SayButton } from "@/components/audio/say-button";
import { useSpeechInput } from "@/components/speech/speech-provider";
import { Button } from "@/components/ui/button";
import { Input, Notice, Textarea } from "@/components/ui";
import { countWords } from "@/lib/grading";
import type { CheckedAnswer, PlayerExercise, PlayerQuestion } from "@/lib/player-types";

interface QuestionProps {
  question: PlayerQuestion;
  value: string;
  onChange: (value: string) => void;
  /** Set once the answer has been checked; the input is then read-only. */
  result: CheckedAnswer | undefined;
  disabled: boolean;
}

const choiceTone = (selected: boolean, right: boolean, wrong: boolean) =>
  right ? "border-good bg-good-soft" : wrong ? "border-bad bg-bad-soft" : selected ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-control";

export function ChoiceQuestion({ question, value, onChange, result, disabled }: QuestionProps) {
  return (
    <div role="radiogroup" aria-label="პასუხის ვარიანტები" className="grid gap-3 sm:grid-cols-2">
      {question.options!.map((option) => {
        const selected = value === option.id;
        const right = Boolean(result) && option.text === result!.correctAnswer;
        const wrong = Boolean(result) && selected && !right;
        return (
          <button key={option.id} type="button" role="radio" aria-checked={selected} disabled={disabled} onClick={() => onChange(option.id)} className={`flex min-h-14 items-center justify-between gap-3 rounded-[10px] border-2 px-4 py-3 text-left text-[17px] font-medium transition-colors ${choiceTone(selected, right, wrong)}`}>
            {option.text}
            {right && <Check className="size-5 shrink-0 text-good" aria-label="სწორია" />}
            {wrong && <X className="size-5 shrink-0 text-bad" aria-label="არასწორია" />}
          </button>
        );
      })}
    </div>
  );
}

/** Enter checks the answer, as it does in a one-line field. */
function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
  event.preventDefault();
  event.currentTarget.form?.requestSubmit();
}

export function TypedQuestion({ question, value, onChange, disabled, long }: QuestionProps & { long: boolean }) {
  const shared = { value, disabled, spellCheck: false, autoCapitalize: "off", autoComplete: "off", "aria-label": question.prompt || "შენი პასუხი", placeholder: "დაწერე პასუხი" };
  return long ? (
    <Textarea {...shared} rows={2} enterKeyHint="done" onKeyDown={submitOnEnter} onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))} className="text-lg" />
  ) : (
    <Input {...shared} onChange={(e) => onChange(e.target.value)} className="max-w-sm text-lg" />
  );
}

export function TilesQuestion({ question, onChange, disabled }: QuestionProps) {
  const tokens = question.tokens!;
  const [picked, setPicked] = useState<number[]>([]);
  function update(next: number[]) {
    setPicked(next);
    onChange(next.map((i) => tokens[i]).join(" "));
  }
  const tile = "min-h-11 rounded-lg border border-control bg-surface px-3.5 text-[17px] font-medium";
  return (
    <div className="space-y-4">
      <div aria-label="შენი წინადადება" role="group" className="flex min-h-16 flex-wrap items-center gap-2 rounded-[10px] border-2 border-dashed border-control p-2.5">
        {picked.length === 0 && <span className="px-1 text-muted">აირჩიე სიტყვები ქვემოდან</span>}
        {picked.map((index, position) => (
          <button key={index} type="button" disabled={disabled} onClick={() => update(picked.filter((_, p) => p !== position))} className={`${tile} border-primary bg-primary-soft`}>
            {tokens[index]}
          </button>
        ))}
      </div>
      <div aria-label="სიტყვები" role="group" className="flex flex-wrap gap-2">
        {tokens.map((token, index) => (
          <button key={index} type="button" disabled={disabled || picked.includes(index)} onClick={() => update([...picked, index])} className={`${tile} hover:border-primary disabled:opacity-35`}>
            {token}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MatchingQuestions({ exercise, values, onChange, results, disabled }: {
  exercise: PlayerExercise;
  values: Record<string, string>;
  onChange: (id: string, value: string) => void;
  results: Record<string, CheckedAnswer>;
  disabled: boolean;
}) {
  const [active, setActive] = useState<string | null>(exercise.questions[0]?.id ?? null);
  const options = exercise.questions[0]?.options ?? [];
  const usedBy = (optionId: string) => exercise.questions.find((q) => values[q.id] === optionId);
  const isPicture = exercise.type === "MATCH_PICTURE";

  function assign(optionId: string) {
    if (!active) return;
    const owner = usedBy(optionId);
    if (owner) onChange(owner.id, "");
    onChange(active, optionId);
    setActive(exercise.questions.find((q) => q.id !== active && !values[q.id])?.id ?? null);
  }

  return (
    <div className="space-y-5">
      <ul className={isPicture ? "grid grid-cols-2 gap-3 sm:grid-cols-4" : "space-y-3"}>
        {exercise.questions.map((q) => {
          const result = results[q.id];
          const chosen = options.find((o) => o.id === values[q.id]);
          return (
            <li key={q.id}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={active === q.id}
                aria-label={isPicture ? `სურათი ${q.emoji}: ${chosen?.text ?? "პასუხი არ არის"}` : undefined}
                onClick={() => setActive(q.id)}
                className={`flex w-full gap-3 rounded-[10px] border-2 p-3 text-left ${isPicture ? "flex-col items-center text-center" : "flex-wrap items-center justify-between"} ${result ? (result.isCorrect ? "border-good bg-good-soft" : "border-bad bg-bad-soft") : active === q.id ? "border-primary bg-primary-soft" : "border-line bg-surface"}`}
              >
                {isPicture ? <Picture question={q} /> : <span className="text-[17px] font-semibold">{q.prompt}</span>}
                <span className={`inline-flex min-h-9 items-center rounded-lg px-3 text-[15px] ${chosen ? "bg-surface font-medium" : "border border-dashed border-control text-muted"}`}>
                  {chosen?.text ?? "აირჩიე"}
                </span>
              </button>
              {result && !result.isCorrect && <p className="mt-1 px-1 text-sm text-bad">სწორია: {result.correctAnswer}</p>}
            </li>
          );
        })}
      </ul>
      {!disabled && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="ვარიანტები">
          {options.map((o) => (
            <button key={o.id} type="button" onClick={() => assign(o.id)} className={`min-h-11 rounded-lg border border-control bg-surface px-3.5 py-2 text-left text-[15px] font-medium hover:border-primary ${usedBy(o.id) ? "opacity-40" : ""}`}>
              {o.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Picture({ question }: { question: PlayerQuestion }) {
  if (question.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- admins may link images from any host
    return <img src={question.imageUrl} alt="" className="h-24 w-full rounded-lg object-cover" />;
  }
  return <span aria-hidden className="text-6xl leading-none">{question.emoji}</span>;
}

export function ParagraphQuestion({ question, value, onChange, disabled }: QuestionProps) {
  const words = countWords(value);
  const target = question.minWords ?? 5;
  return (
    <div>
      <Textarea rows={6} value={value} disabled={disabled} maxLength={4000} lang="en" onChange={(e) => onChange(e.target.value)} aria-label="შენი ტექსტი" placeholder="დაწერე ინგლისურად" className="text-lg" />
      <p className={`mt-1 text-sm tabular-nums ${words >= target ? "text-good" : "text-muted"}`}>{words} სიტყვა, საჭიროა მინიმუმ {target}</p>
    </div>
  );
}

export function SpokenQuestion({ exercise, question, value, onChange, disabled, onSkip }: QuestionProps & { exercise: PlayerExercise; onSkip: () => void }) {
  const input = useSpeechInput(onChange);
  const isPronunciation = exercise.type === "PRONUNCIATION";
  const listening = input.state === "listening";
  return (
    <div className="space-y-4">
      {!disabled && (input.supported || isPronunciation) && (
        <div className="flex flex-wrap items-center gap-3">
          {input.supported && <Button size="lg" variant={listening ? "danger" : "primary"} busy={input.state === "working"} onClick={listening ? input.stop : input.start}>
            {listening ? <Square className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
            {listening ? "დაასრულე" : value ? "თქვი თავიდან" : "დააჭირე და ილაპარაკე"}
          </Button>}
          {isPronunciation && <SayButton text={question.prompt} audioUrl={exercise.audioUrl} label="მოუსმინე ნიმუშს" />}
          {listening && <span role="status" className="text-muted">გისმენ…</span>}
        </div>
      )}
      {(input.interim || value) && (
        <p className="rounded-[10px] bg-sunken px-4 py-3 text-lg" lang="en">{listening ? input.interim : value}</p>
      )}
      {input.error && <Notice tone="bad">{input.error}</Notice>}
      {!disabled && !input.supported && (
        <Notice tone="saffron">ეს ბრაუზერი მეტყველებას ვერ ამოიცნობს. სცადე Chrome, Edge ან Safari, ან გამოტოვე სავარჯიშო.</Notice>
      )}
      {!disabled && (
        <Button variant="ghost" size="sm" onClick={onSkip}>ახლა ვერ ვლაპარაკობ, გამოტოვე</Button>
      )}
    </div>
  );
}
