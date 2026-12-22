"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ExercisePurpose, ExerciseType, Skill } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/ui";
import { exerciseProblem, TYPE_RULES } from "@/lib/admin/exercise-rules";
import type { ExerciseParent } from "@/lib/admin/resources";
import { api, ApiError } from "@/lib/api";
import { EXERCISE_TYPE_KA, SKILL_KA, SKILLS } from "@/lib/labels";
import { useAction } from "@/lib/use-action";
import { AudioField } from "./audio-field";

export interface AnswerDraft { text: string; isCorrect: boolean }
export interface QuestionDraft { id?: string; prompt: string; promptKa: string; emoji: string; imageUrl: string; explanationKa: string; minWords: number | null; answers: AnswerDraft[] }
export interface ExerciseDraft { id?: string; type: ExerciseType; skill: Skill; purpose: ExercisePurpose; instructionKa: string; passage: string; points: number; audioId: string; questions: QuestionDraft[] }

const DEFAULT_SKILL: Partial<Record<ExerciseType, Skill>> = {
  LISTEN_SELECT: "LISTENING", LISTEN_TYPE: "LISTENING", COMPLETE_CONVERSATION: "LISTENING", READ_ANSWER: "READING", WRITE_PARAGRAPH: "WRITING",
  PRONUNCIATION: "SPEAKING", SPEAKING_QUESTION: "SPEAKING", MATCH_DEFINITION: "VOCABULARY", MATCH_PICTURE: "VOCABULARY",
};

function emptyQuestion(type: ExerciseType): QuestionDraft {
  const wrong = TYPE_RULES[type].answers === "choice" ? 2 : 0;
  return { prompt: "", promptKa: "", emoji: "", imageUrl: "", explanationKa: "", minWords: TYPE_RULES[type].minWords ? 20 : null, answers: [{ text: "", isCorrect: true }, ...Array.from({ length: wrong }, () => ({ text: "", isCorrect: false }))] };
}

export function emptyExercise(type: ExerciseType = "MULTIPLE_CHOICE"): ExerciseDraft {
  return {
    type, skill: DEFAULT_SKILL[type] ?? "GRAMMAR", purpose: "PRACTICE", instructionKa: EXERCISE_TYPE_KA[type], passage: "", points: 10, audioId: "",
    questions: Array.from({ length: TYPE_RULES[type].minQuestions ?? 1 }, () => emptyQuestion(type)),
  };
}

/** The inputs follow the chosen exercise type; the same rules run again on the server. */
export function ExerciseEditor({ initial, parent, parentId, parentHasAudio, onSaved, onCancel }: {
  initial: ExerciseDraft;
  parent: ExerciseParent;
  parentId: string;
  parentHasAudio: boolean;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const { busy, error, run } = useAction();
  const rule = TYPE_RULES[draft.type];
  const set = (patch: Partial<ExerciseDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const setQuestion = (index: number, patch: Partial<QuestionDraft>) => setDraft((d) => ({ ...d, questions: d.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)) }));

  function changeType(type: ExerciseType) {
    if (initial.id) return set({ type });
    setDraft((d) => ({ ...emptyExercise(type), purpose: d.purpose, points: d.points }));
  }

  async function save() {
    const cleaned = {
      ...draft,
      questions: draft.questions.map((q) => {
        const answers = q.answers.filter((a) => a.text.trim() !== "");
        // The spoken sentence is its own answer.
        return { ...q, answers: draft.type === "PRONUNCIATION" ? [{ text: q.prompt, isCorrect: true }] : answers };
      }),
    };
    const ok = await run(async () => {
      const problem = exerciseProblem({ ...cleaned, passage: cleaned.passage || null, hasAudio: Boolean(cleaned.audioId) || parentHasAudio });
      if (problem) throw new ApiError("INVALID", problem);
      const { id, ...body } = cleaned;
      return id ? api(`/api/admin/exercises/${id}`, { method: "PUT", body }) : api("/api/admin/exercises", { body: { ...body, parent, parentId } });
    });
    if (ok) onSaved();
  }

  return (
    <div className="space-y-5 rounded-[14px] border-2 border-primary bg-surface p-5" role="group" aria-label="სავარჯიშოს რედაქტორი">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="ტიპი"><Select value={draft.type} onChange={(e) => changeType(e.target.value as ExerciseType)}>{Object.entries(EXERCISE_TYPE_KA).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        <Field label="უნარი"><Select value={draft.skill} onChange={(e) => set({ skill: e.target.value as Skill })}>{SKILLS.map((s) => <option key={s} value={s}>{SKILL_KA[s]}</option>)}</Select></Field>
        <Field label="ქულა"><Input type="number" min={1} max={100} value={draft.points} onChange={(e) => set({ points: Number(e.target.value) })} /></Field>
        {parent === "grammarTopicId" && <Field label="სად გამოჩნდეს"><Select value={draft.purpose} onChange={(e) => set({ purpose: e.target.value as ExercisePurpose })}><option value="PRACTICE">სავარჯიშოებში</option><option value="TEST">მოკლე ტესტში</option></Select></Field>}
      </div>
      <Field label="ინსტრუქცია მოსწავლისთვის"><Input value={draft.instructionKa} onChange={(e) => set({ instructionKa: e.target.value })} /></Field>
      {rule.passage && <Field label={rule.passage === "required" ? "ტექსტი" : "ტექსტი (არასავალდებულო)"}><Textarea lang="en" rows={5} value={draft.passage} onChange={(e) => set({ passage: e.target.value })} /></Field>}
      {rule.audio && <AudioField label={rule.audio === "required" && !parentHasAudio ? "აუდიო" : "აუდიო (არასავალდებულო)"} value={draft.audioId} onChange={(audioId) => set({ audioId })} />}

      {draft.questions.map((q, i) => (
        <fieldset key={i} className="space-y-4 rounded-[10px] border border-line p-4">
          <legend className="px-1 font-semibold">კითხვა {i + 1}</legend>
          {rule.prompt && <Field label={rule.prompt}><Textarea rows={2} value={q.prompt} onChange={(e) => setQuestion(i, { prompt: e.target.value })} /></Field>}
          {draft.type !== "TRANSLATE_TO_TARGET" && !rule.picture && <Field label="ქართული მინიშნება ან თარგმანი"><Input value={q.promptKa} onChange={(e) => setQuestion(i, { promptKa: e.target.value })} /></Field>}
          {rule.picture && (
            <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
              <Field label="Emoji"><Input value={q.emoji} maxLength={8} onChange={(e) => setQuestion(i, { emoji: e.target.value })} /></Field>
              <Field label="ან სურათის ბმული"><Input type="url" value={q.imageUrl} placeholder="https://" onChange={(e) => setQuestion(i, { imageUrl: e.target.value })} /></Field>
            </div>
          )}
          {rule.minWords && <Field label="მინიმუმ სიტყვა"><Input type="number" min={1} value={q.minWords ?? ""} onChange={(e) => setQuestion(i, { minWords: e.target.value ? Number(e.target.value) : null })} className="max-w-32" /></Field>}
          {draft.type !== "PRONUNCIATION" && <Answers kind={rule.answers} answers={q.answers} onChange={(answers) => setQuestion(i, { answers })} sample={Boolean(rule.minWords)} />}
          <Field label="ახსნა ქართულად"><Textarea rows={2} value={q.explanationKa} onChange={(e) => setQuestion(i, { explanationKa: e.target.value })} /></Field>
          {draft.questions.length > (rule.minQuestions ?? 1) && <Button variant="danger" size="sm" onClick={() => set({ questions: draft.questions.filter((_, n) => n !== i) })}>კითხვის წაშლა</Button>}
        </fieldset>
      ))}
      <Button variant="ghost" size="sm" onClick={() => set({ questions: [...draft.questions, emptyQuestion(draft.type)] })}><Plus className="size-4" aria-hidden />კითხვის დამატება</Button>
      {error && <Notice tone="bad">{error.message}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button busy={busy} onClick={save}>სავარჯიშოს შენახვა</Button>
        <Button variant="secondary" onClick={onCancel}>გაუქმება</Button>
      </div>
    </div>
  );
}

function Answers({ kind, answers, onChange, sample }: { kind: (typeof TYPE_RULES)[ExerciseType]["answers"]; answers: AnswerDraft[]; onChange: (a: AnswerDraft[]) => void; sample: boolean }) {
  const single = kind === "one";
  const canBeWrong = kind !== "accepted" && !single;
  const title = sample ? "პასუხის ნიმუში" : single ? "სწორი პასუხი" : kind === "accepted" ? "სწორი პასუხები (ყველა მისაღები ვერსია)" : kind === "tiles" ? "სწორი წინადადება და ზედმეტი სიტყვები" : "პასუხები (მონიშნე სწორი)";
  const update = (index: number, patch: Partial<AnswerDraft>) =>
    onChange(answers.map((a, i) => (i === index ? { ...a, ...patch } : kind === "choice" && patch.isCorrect ? { ...a, isCorrect: false } : a)));
  const shown = single ? answers.slice(0, 1) : answers;
  return (
    <div role="group" aria-label={title}>
      <p className="mb-2 text-[15px] font-medium">{title}</p>
      <div className="space-y-2">
        {shown.map((a, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            {sample ? <Textarea aria-label={title} rows={3} value={a.text} onChange={(e) => update(i, { text: e.target.value })} /> : <Input aria-label={`პასუხი ${i + 1}`} value={a.text} onChange={(e) => update(i, { text: e.target.value })} />}
            {canBeWrong && <span className="shrink-0"><Checkbox label="სწორია" checked={a.isCorrect} onChange={(e) => update(i, { isCorrect: e.target.checked })} /></span>}
            {!single && answers.length > 1 && <button type="button" aria-label={`წაშალე პასუხი ${i + 1}`} onClick={() => onChange(answers.filter((_, n) => n !== i))} className="grid size-11 shrink-0 place-items-center rounded-lg text-bad hover:bg-bad-soft"><Trash2 className="size-5" aria-hidden /></button>}
          </div>
        ))}
      </div>
      {!single && answers.length < 12 && <Button variant="ghost" size="sm" className="mt-1" onClick={() => onChange([...answers, { text: "", isCorrect: kind === "accepted" }])}><Plus className="size-4" aria-hidden />პასუხის დამატება</Button>}
    </div>
  );
}
