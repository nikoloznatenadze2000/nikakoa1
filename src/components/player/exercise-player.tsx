"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AudioPlayer } from "@/components/audio/audio-player";
import { SayButton } from "@/components/audio/say-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState, Notice, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { api, ApiError } from "@/lib/api";
import { isMatching, isSpoken } from "@/lib/grading";
import type { SessionKind } from "@/generated/prisma/enums";
import type { CheckedAnswer, PlayerExercise, PlayerQuestion, PlayerSession } from "@/lib/player-types";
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

  if (error) {
    return (
      <EmptyState
        title={error.code === "PLAN_LIMIT" ? "უფასო გეგმის ლიმიტი" : "სავარჯიშო ვერ გაიხსნა"}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            {error.code === "PLAN_LIMIT" && <ButtonLink href="/settings#plan">ნახე გეგმები</ButtonLink>}
            {(error.code === "OFFLINE" || error.code === "INTERNAL") && <Button onClick={start}>სცადე თავიდან</Button>}
            <ButtonLink href={exitHref} variant="secondary">უკან</ButtonLink>
          </div>
        }
      >
        {error.message}
      </EmptyState>
    );
  }
  if (!session) {
    return <div role="status" className="h-96 animate-pulse rounded-[14px] bg-sunken"><span className="sr-only">იტვირთება</span></div>;
  }
  return <Run session={session} exitHref={exitHref} />;
}

function Run({ session, exitHref }: { session: PlayerSession; exitHref: string }) {
  const router = useRouter();
  const toast = useToast();
  const steps = useMemo(() => toSteps(session), [session]);
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, CheckedAnswer>>({});
  const { busy, error, run } = useAction();
  const isTest = session.mode === "TEST";
  const step = steps[index]!;
  const checked = step.questions.every((q) => results[q.id]);
  const ready = step.questions.every((q) => values[q.id]?.trim());
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (index > 0) heading.current?.focus();
  }, [index]);

  const setValue = (id: string, value: string) => setValues((all) => ({ ...all, [id]: value }));

  const finish = useCallback(
    () =>
      run(async () => {
        const done = await api<Finished>(`/api/sessions/${session.id}/finish`);
        for (const badge of done.achievements) toast(`ახალი მიღწევა: ${badge.titleKa}`, "badge");
        router.replace(`/results/${session.id}`);
        router.refresh();
        // Keep the button busy until the results page takes over.
        await new Promise(() => {});
      }),
    [run, router, session.id, toast],
  );

  const next = () => (index + 1 < steps.length ? setIndex(index + 1) : void finish());

  function send(skipped: boolean) {
    void run(async () => {
      const fresh: Record<string, CheckedAnswer> = {};
      for (const q of step.questions) {
        if (results[q.id]) continue;
        try {
          fresh[q.id] = await api<CheckedAnswer>(`/api/sessions/${session.id}/answers`, { body: { questionId: q.id, response: values[q.id] ?? "", skipped } });
        } catch (e) {
          // The first try reached the server but its reply was lost; the answer is stored, so move on.
          if (!(e instanceof ApiError && e.code === "CONFLICT" && isTest)) throw e;
        }
      }
      if (isTest) return next();
      setResults((all) => ({ ...all, ...fresh }));
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (checked) next();
    else if (ready) send(false);
  }

  const done = index + (checked ? 1 : 0);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-4">
        <ButtonLink href={exitHref} variant="ghost" size="sm" aria-label="სავარჯიშოდან გასვლა"><X className="size-5" aria-hidden /></ButtonLink>
        <ProgressBar value={done} max={steps.length} label="შესრულებული სავარჯიშოები" tone="saffron" />
        <span className="shrink-0 text-sm text-muted tabular-nums">{index + 1} / {steps.length}</span>
        {session.minutes && <Countdown minutes={session.minutes} onEnd={finish} />}
      </div>

      <form onSubmit={submit} key={index} className="rise space-y-6">
        <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none sm:text-2xl">{step.exercise.instructionKa}</h1>
        {step.exercise.audioUrl && step.exercise.type !== "PRONUNCIATION" && <AudioPlayer key={step.exercise.id} src={step.exercise.audioUrl} />}
        {step.exercise.passage && <Passage text={step.exercise.passage} />}
        <StepBody step={step} values={values} results={results} disabled={busy || checked} setValue={setValue} onSkip={() => send(true)} />

        {error && <Notice tone="bad">{error.message}</Notice>}
        {checked && !isMatching(step.exercise.type) && <Feedback result={results[step.questions[0]!.id]!} />}
        {checked && isMatching(step.exercise.type) && <MatchingFeedback results={step.questions.map((q) => results[q.id]!)} />}

        <div className="sticky bottom-20 flex justify-end border-t border-line bg-bg py-4 lg:bottom-0">
          <Button type="submit" size="lg" busy={busy} disabled={!ready && !checked} className="w-full sm:w-auto sm:min-w-44">
            {checked ? (index + 1 < steps.length ? "გაგრძელება" : "დასრულება") : isTest ? (index + 1 < steps.length ? "შემდეგი" : "დასრულება") : "შემოწმება"}
          </Button>
        </div>
      </form>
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

function Feedback({ result }: { result: CheckedAnswer }) {
  if (result.skipped) return <Notice tone="saffron">{result.feedbackKa}</Notice>;
  return (
    <div role="status" className={`rise rounded-[14px] p-5 ${result.isCorrect ? "bg-good-soft" : "bg-bad-soft"}`}>
      <p className={`flex items-center gap-2 text-lg font-bold ${result.isCorrect ? "text-good" : "text-bad"}`}>
        {result.isCorrect ? <Check className="size-6" aria-hidden /> : <X className="size-6" aria-hidden />}
        {result.isCorrect ? `სწორია! +${result.points} ქულა` : "არასწორია"}
        {result.score > 0 && result.score < 100 && <span className="ml-auto text-base tabular-nums">{result.score}%</span>}
      </p>
      {(!result.isCorrect || result.score < 100) && result.correctAnswer && (
        <p className="mt-2"><span className="text-muted">სწორი პასუხი:</span> <strong>{result.correctAnswer}</strong></p>
      )}
      {result.feedbackKa && <p className="mt-2 leading-relaxed">{result.feedbackKa}</p>}
    </div>
  );
}

function MatchingFeedback({ results }: { results: CheckedAnswer[] }) {
  const right = results.filter((r) => r.isCorrect).length;
  const notes = results.filter((r) => !r.isCorrect && r.feedbackKa);
  return (
    <div role="status" className={`rise rounded-[14px] p-5 ${right === results.length ? "bg-good-soft" : "bg-bad-soft"}`}>
      <p className={`text-lg font-bold ${right === results.length ? "text-good" : "text-bad"}`}>სწორია {right} / {results.length}</p>
      {notes.length > 0 && <ul className="mt-2 space-y-1">{notes.map((n) => <li key={n.questionId}>{n.feedbackKa}</li>)}</ul>}
    </div>
  );
}
