"use client";

import { Check, Heart, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AudioPlayer } from "@/components/audio/audio-player";
import { SayButton } from "@/components/audio/say-button";
import { Mascot } from "@/components/mascot";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Notice, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api, ApiError } from "@/lib/api";
import { isMatching, isOpenEnded, isSpoken } from "@/lib/grading";
import { HEART_MINUTES } from "@/lib/hearts";
import type { SessionKind } from "@/generated/prisma/enums";
import type { CheckedAnswer, PlayerExercise, PlayerQuestion, PlayerSession } from "@/lib/player-types";
import { playSound, setSounds, useSounds } from "@/lib/sounds";
import { useAction } from "@/lib/use-action";
import { ChoiceQuestion, MatchingQuestions, ParagraphQuestion, Picture, SpokenQuestion, TilesQuestion, TypedQuestion } from "./questions";
import { Countdown } from "./countdown";

/** Matching is answered as a whole; every other exercise goes one question at a time. */
interface Step {
  exercise: PlayerExercise;
  questions: PlayerQuestion[];
}

const toSteps = (session: PlayerSession): Step[] =>
  session.exercises.flatMap((exercise) => (isMatching(exercise.type) ? [{ exercise, questions: exercise.questions }] : exercise.questions.map((q) => ({ exercise, questions: [q] }))));

interface Finished {
  sessionId: string;
  xp: number;
  earnedHeart: boolean;
  achievements: { titleKa: string }[];
}

interface Props {
  kind: SessionKind;
  refId?: string;
  /** Where the close button leads. */
  exitHref: string;
}

export function ExercisePlayer({ kind, refId, exitHref }: Props) {
  const [session, setSession] = useState<PlayerSession | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const started = useRef(false);

  const start = useCallback(() => {
    setError(null);
    api<PlayerSession>("/api/sessions", { body: { kind, refId } }).then(setSession, setError);
  }, [kind, refId]);

  useEffect(() => {
    // React runs effects twice in development; a session must start once.
    if (started.current) return;
    started.current = true;
    start();
  }, [start]);

  if (error?.code === "NO_HEARTS") return <OutOfHearts exitHref={exitHref} />;
  if (error) {
    const noMistakes = kind === "MISTAKES" && error.code === "NOT_FOUND";
    return (
      <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState
        title={error.code === "PLAN_LIMIT" ? "უფასო გეგმის ლიმიტი" : noMistakes ? "შეცდომები გასწორებულია" : "სავარჯიშო ვერ გაიხსნა"}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            {error.code === "PLAN_LIMIT" && <ButtonLink href="/settings#plan">ნახე გეგმები</ButtonLink>}
            {(error.code === "OFFLINE" || error.code === "INTERNAL") && <Button onClick={start}>სცადე თავიდან</Button>}
            {noMistakes && <ButtonLink href="/practice">სხვა ვარჯიშები</ButtonLink>}
            <ButtonLink href={exitHref} variant="secondary">უკან</ButtonLink>
          </div>
        }
      >
        {error.message}
      </EmptyState></div>
    );
  }
  if (!session) {
    return <div role="status" className="grid min-h-dvh place-items-center"><Mascot mood="think" className="size-28 animate-pulse" /><span className="sr-only">იტვირთება</span></div>;
  }
  return <Run session={session} exitHref={exitHref} />;
}

/** One turn at a step. Steps answered wrongly come round again after the others. */
interface Turn {
  step: number;
  retry: boolean;
}

const PRAISE = ["სწორია!", "ყოჩაღ, სწორია!", "ზუსტად, სწორია!", "შესანიშნავია, სწორია!"];

function Run({ session, exitHref }: { session: PlayerSession; exitHref: string }) {
  const router = useRouter();
  const toast = useToast();
  const steps = useMemo(() => toSteps(session), [session]);
  const isTest = session.mode === "TEST";
  const [turns, setTurns] = useState<Turn[]>(() => steps.map((_, step) => ({ step, retry: false })));
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, CheckedAnswer>>({});
  const [hearts, setHearts] = useState(session.hearts);
  const [combo, setCombo] = useState(0);
  const { busy, error, run } = useAction();
  const { step: stepIndex, retry } = turns[index]!;
  const step = steps[stepIndex]!;
  const checked = step.questions.every((q) => results[q.id]);
  const ready = step.questions.every((q) => values[q.id]?.trim());
  const heading = useRef<HTMLHeadingElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const leave = useRef<HTMLDialogElement>(null);
  const passed = checked && step.questions.every((q) => results[q.id]!.isCorrect || results[q.id]!.skipped);
  const last = index + 1 === turns.length;
  const outOfHearts = hearts === 0 && !retry && (turns.slice(index + (checked ? 1 : 0)).some((t) => !t.retry));

  useEffect(() => {
    if (index > 0) heading.current?.focus();
  }, [index]);
  useEffect(() => {
    // The next Enter continues, and a screen reader lands beside the feedback.
    if (checked) button.current?.focus();
  }, [checked]);

  const setValue = (id: string, value: string) => setValues((all) => ({ ...all, [id]: value }));

  const finish = useCallback(
    () =>
      run(async () => {
        const done = await api<Finished>(`/api/sessions/${session.id}/finish`);
        playSound("done");
        for (const badge of done.achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
        router.replace(`/results/${session.id}${done.earnedHeart ? "?heart=1" : ""}`);
        router.refresh();
        // Keep the button busy until the results page takes over.
        await new Promise(() => {});
      }),
    [run, router, session.id, toast],
  );

  function next() {
    if (last) return void finish();
    const upcoming = turns[index + 1]!;
    if (upcoming.retry) {
      const ids = steps[upcoming.step]!.questions.map((q) => q.id);
      const without = <T,>(all: Record<string, T>) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.includes(id)));
      setValues(without);
      setResults(without);
    }
    setIndex(index + 1);
  }

  function send(skipped: boolean) {
    void run(async () => {
      const fresh: Record<string, CheckedAnswer> = {};
      try {
        for (const q of step.questions) {
          if (results[q.id]) continue;
          try {
            fresh[q.id] = await api<CheckedAnswer>(`/api/sessions/${session.id}/answers`, { body: { questionId: q.id, response: values[q.id] ?? "", skipped, retry } });
          } catch (e) {
            // The first try reached the server but its reply was lost; the answer is stored, so move on.
            if (!(e instanceof ApiError && e.code === "CONFLICT" && isTest)) throw e;
          }
        }
      } catch (e) {
        if (e instanceof ApiError && e.code === "NO_HEARTS") return setHearts(0);
        // Pairs already accepted must not be sent again.
        setResults((all) => ({ ...all, ...fresh }));
        throw e;
      }
      if (isTest) return next();
      setResults((all) => ({ ...all, ...fresh }));
      if (skipped) return;
      const left = Object.values(fresh).flatMap((r) => r.hearts ?? []);
      if (left.length > 0) setHearts(Math.min(...left));
      const right = step.questions.every((q) => (fresh[q.id] ?? results[q.id])?.isCorrect);
      playSound(right ? "right" : "wrong");
      setCombo(right ? combo + 1 : 0);
      if (!right && !isOpenEnded(step.exercise.type) && !isSpoken(step.exercise.type)) setTurns([...turns, { step: stepIndex, retry: true }]);
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (checked) next();
    else if (ready) send(false);
  }

  if (outOfHearts && !checked) return <OutOfHearts exitHref={exitHref} />;

  // Only finished steps move the bar, so a question that comes back does not.
  const waiting = new Set(turns.slice(index + (checked ? 1 : 0)).map((t) => t.step)).size;
  return (
    <form onSubmit={submit} className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 bg-bg">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
          <button type="button" aria-label="სავარჯიშოდან გასვლა" onClick={() => (index === 0 && !checked ? router.push(exitHref) : leave.current?.showModal())} className="grid size-11 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-sunken"><X className="size-6" aria-hidden /></button>
          <ProgressBar value={steps.length - waiting} max={steps.length} label="შესრულებული სავარჯიშოები" tone="saffron" size="lg" />
          <span className={isTest ? "shrink-0 text-sm text-muted tabular-nums" : "sr-only"}>{index + 1} / {turns.length}</span>
          {session.minutes && <Countdown minutes={session.minutes} onEnd={finish} />}
          {hearts !== null && <span key={hearts} className="pop inline-flex shrink-0 items-center gap-1.5 text-lg font-bold text-bad tabular-nums"><Heart className="size-6 fill-current" aria-hidden />{hearts}<span className="sr-only">გული დარჩა</span></span>}
          {!isTest && <SoundToggle />}
        </div>
      </header>

      <div key={index} className="rise mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-6 sm:px-6">
        <div>
          {retry && <p className="mb-2 inline-flex items-center gap-1.5 font-semibold text-saffron-ink"><RotateCcw className="size-4" aria-hidden />გავასწოროთ შეცდომა</p>}
          <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none sm:text-2xl">{step.exercise.instructionKa}</h1>
        </div>
        {step.exercise.audioUrl && step.exercise.type !== "PRONUNCIATION" && <AudioPlayer key={step.exercise.id} src={step.exercise.audioUrl} />}
        {step.exercise.passage && <Passage text={step.exercise.passage} />}
        <StepBody step={step} values={values} results={results} disabled={busy || checked} setValue={setValue} onSkip={() => send(true)} />
      </div>

      <div className={`sticky bottom-0 z-20 border-t-2 pb-[env(safe-area-inset-bottom)] ${!checked ? "border-line bg-bg" : passed ? "border-good bg-good-soft" : "border-bad bg-bad-soft"}`}>
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="min-w-0 flex-1">
            {error && <Notice tone="bad">{error.message}</Notice>}
            {checked && (isMatching(step.exercise.type)
              ? <MatchingFeedback results={step.questions.map((q) => results[q.id]!)} />
              : <Feedback result={results[step.questions[0]!.id]!} praise={combo >= 3 ? `სწორია! ზედიზედ ${combo}` : PRAISE[index % PRAISE.length]!} />)}
          </div>
          <Button ref={button} type="submit" size="lg" variant={checked && !passed ? "bad" : checked ? "good" : "primary"} busy={busy} disabled={!ready && !checked} className="w-full shrink-0 sm:w-auto sm:min-w-44">
            {checked ? (last ? "დასრულება" : "გაგრძელება") : isTest ? (last ? "დასრულება" : "შემდეგი") : "შემოწმება"}
          </Button>
        </div>
      </div>

      <dialog ref={leave} aria-labelledby="leave-title" className="card m-auto w-[min(92vw,400px)] p-6 text-center text-ink backdrop:bg-black/50">
        <Mascot mood="sad" className="mx-auto size-24" />
        <h2 id="leave-title" className="mt-3 text-xl font-bold">ნამდვილად გადიხარ?</h2>
        <p className="mt-2 text-muted">ამ სავარჯიშოს პროგრესი არ შეინახება.</p>
        <div className="mt-5 grid gap-2">
          <Button size="lg" onClick={() => leave.current?.close()}>გავაგრძელებ</Button>
          <ButtonLink size="lg" variant="ghost" href={exitHref}>გასვლა</ButtonLink>
        </div>
      </dialog>
    </form>
  );
}

function SoundToggle() {
  const on = useSounds();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button type="button" aria-pressed={on} aria-label="ხმოვანი ეფექტები" onClick={() => setSounds(!on)} className="grid size-11 shrink-0 place-items-center rounded-[10px] text-muted hover:bg-sunken"><Icon className="size-5" aria-hidden /></button>
  );
}

/** Shown before a lesson starts or in the middle of one, when no heart is left. */
function OutOfHearts({ exitHref }: { exitHref: string }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 py-10 text-center">
      <Mascot mood="sad" className="size-36" />
      <h1 className="text-2xl font-bold">გულები დაგიმთავრდა</h1>
      <p className="text-muted">ყოველ {HEART_MINUTES} წუთში ერთი გული ბრუნდება. თუ ლოდინი არ გინდა, გაიმეორე შეცდომები და ერთს ახლავე დაიბრუნებ.</p>
      <div className="mt-2 grid w-full gap-2">
        <ButtonLink size="lg" href="/play?kind=MISTAKES">გაიმეორე და აიღე გული</ButtonLink>
        <ButtonLink size="lg" variant="ghost" href={exitHref}>უკან</ButtonLink>
      </div>
    </div>
  );
}

function Passage({ text }: { text: string }) {
  return (
    <div lang="en" className="card max-h-[45dvh] space-y-3 overflow-y-auto p-5 text-[17px] leading-relaxed" tabIndex={0} role="region" aria-label="ტექსტი">
      {text.split(/\n+/).map((line, i) => {
        const speaker = line.match(/^([A-Z][\w. ]{0,20}):\s(.*)$/);
        return speaker ? <p key={i}><strong className="text-primary">{speaker[1]}:</strong> {speaker[2]}</p> : <p key={i}>{line}</p>;
      })}
    </div>
  );
}

function StepBody({ step, values, results, disabled, setValue, onSkip }: {
  step: Step;
  values: Record<string, string>;
  results: Record<string, CheckedAnswer>;
  disabled: boolean;
  setValue: (id: string, value: string) => void;
  onSkip: () => void;
}) {
  const { exercise } = step;
  if (isMatching(exercise.type)) return <MatchingQuestions exercise={exercise} values={values} results={results} disabled={disabled} onChange={setValue} />;

  const question = step.questions[0]!;
  const props = { question, value: values[question.id] ?? "", onChange: (v: string) => setValue(question.id, v), result: results[question.id], disabled };
  const hidePrompt = exercise.type === "LISTEN_TYPE";
  return (
    <div className="space-y-5">
      {question.emoji && !hidePrompt && <Picture question={question} />}
      {question.prompt && !hidePrompt && (
        <div className="flex items-start gap-2">
          <p className="text-xl leading-relaxed font-medium whitespace-pre-line">{question.prompt}</p>
          {exercise.type === "TRANSLATE_TO_NATIVE" && <SayButton text={question.prompt} audioUrl={exercise.audioUrl} />}
        </div>
      )}
      {question.promptKa && <p className="text-muted">{question.promptKa}</p>}
      {question.options ? (
        <ChoiceQuestion {...props} />
      ) : question.tokens ? (
        <TilesQuestion {...props} />
      ) : isSpoken(exercise.type) ? (
        <SpokenQuestion {...props} exercise={exercise} onSkip={onSkip} />
      ) : exercise.type === "WRITE_PARAGRAPH" ? (
        <ParagraphQuestion {...props} />
      ) : (
        <TypedQuestion {...props} long={exercise.type !== "FILL_BLANK" && exercise.type !== "COMPLETE_CONVERSATION"} />
      )}
    </div>
  );
}

function Feedback({ result, praise }: { result: CheckedAnswer; praise: string }) {
  if (result.skipped) return <p role="status">{result.feedbackKa}</p>;
  return (
    <div role="status" className="rise flex max-h-[38dvh] items-start gap-3 overflow-y-auto">
      <Mascot mood={result.isCorrect ? "cheer" : "think"} className="hidden size-16 shrink-0 sm:block" />
      <div className="min-w-0">
        <p className={`flex items-center gap-2 text-lg font-bold ${result.isCorrect ? "text-good" : "text-bad"}`}>
          {result.isCorrect ? <Check className="size-6 shrink-0" aria-hidden /> : <X className="size-6 shrink-0" aria-hidden />}
          {result.isCorrect ? praise : "არასწორია"}
          {result.score > 0 && result.score < 100 && <span className="text-base tabular-nums">{result.score}%</span>}
        </p>
        {(!result.isCorrect || result.score < 100) && result.correctAnswer && (
          <p className="mt-1"><span>სწორი პასუხი:</span> <strong>{result.correctAnswer}</strong></p>
        )}
        {result.feedbackKa && <p className="mt-1 text-[15px] leading-relaxed">{result.feedbackKa}</p>}
        {result.spared && <HeartSpared>ეს სიტყვა ახალია, გული არ დაგაკლდა.</HeartSpared>}
      </div>
    </div>
  );
}

function HeartSpared({ children }: { children: string }) {
  return <p className="mt-2 flex items-center gap-1.5 text-[15px] font-semibold"><Heart className="size-4 shrink-0 fill-bad text-bad" aria-hidden />{children}</p>;
}

function MatchingFeedback({ results }: { results: CheckedAnswer[] }) {
  const right = results.filter((r) => r.isCorrect).length;
  const notes = results.filter((r) => !r.isCorrect && r.feedbackKa);
  return (
    <div role="status" className="rise max-h-[38dvh] overflow-y-auto">
      <p className={`text-lg font-bold ${right === results.length ? "text-good" : "text-bad"}`}>სწორია {right} / {results.length}</p>
      {notes.length > 0 && <ul className="mt-1 space-y-1 text-[15px]">{notes.map((n) => <li key={n.questionId}>{n.feedbackKa}</li>)}</ul>}
      {results.some((r) => r.spared) && results.every((r) => r.hearts === undefined) && <HeartSpared>ეს სიტყვები ახალია, გული არ დაგაკლდა.</HeartSpared>}
    </div>
  );
}
