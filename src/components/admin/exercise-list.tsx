"use client";

import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Section } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { ExerciseParent } from "@/lib/admin/resources";
import { api } from "@/lib/api";
import { EXERCISE_TYPE_KA, SKILL_KA } from "@/lib/labels";
import { useAction } from "@/lib/use-action";
import { DeleteButton } from "./actions";
import { emptyExercise, ExerciseEditor, type ExerciseDraft } from "./exercise-editor";

type Saved = ExerciseDraft & { id: string };

export function ExerciseList({ exercises, parent, parentId, parentHasAudio }: { exercises: Saved[]; parent: ExerciseParent; parentId: string; parentHasAudio: boolean }) {
  const [editing, setEditing] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();
  const { busy, run } = useAction();

  function saved() {
    setEditing(null);
    toast("სავარჯიშო შენახულია");
    router.refresh();
  }
  function move(index: number, by: number) {
    const ids = exercises.map((e) => e.id);
    [ids[index], ids[index + by]] = [ids[index + by]!, ids[index]!];
    void run(async () => {
      await api("/api/admin/exercises/order", { method: "PUT", body: { parent, parentId, ids } }).catch((e: Error) => toast(e.message, "bad"));
      router.refresh();
    });
  }
  const editor = (initial: ExerciseDraft) => <ExerciseEditor initial={initial} parent={parent} parentId={parentId} parentHasAudio={parentHasAudio} onSaved={saved} onCancel={() => setEditing(null)} />;

  return (
    <Section title={`სავარჯიშოები (${exercises.length})`} action={editing !== "new" && <Button size="sm" onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden />სავარჯიშოს დამატება</Button>}>
      <ol className="space-y-3">
        {exercises.map((e, i) => (
          <li key={e.id}>
            {editing === e.id ? editor(e) : (
              <div className="card flex flex-wrap items-center gap-3 p-4">
                <div className="flex">
                  <button type="button" aria-label="აწიე" disabled={busy || i === 0} onClick={() => move(i, -1)} className="grid size-10 place-items-center rounded-lg text-primary hover:bg-primary-soft disabled:opacity-30"><ArrowUp className="size-5" aria-hidden /></button>
                  <button type="button" aria-label="ჩამოწიე" disabled={busy || i === exercises.length - 1} onClick={() => move(i, 1)} className="grid size-10 place-items-center rounded-lg text-primary hover:bg-primary-soft disabled:opacity-30"><ArrowDown className="size-5" aria-hidden /></button>
                </div>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">{EXERCISE_TYPE_KA[e.type]} <Badge>{SKILL_KA[e.skill]}</Badge>{e.purpose === "TEST" && <Badge tone="saffron">ტესტი</Badge>}{e.audioId && <Badge tone="primary">აუდიო</Badge>}</p>
                  <p className="truncate text-sm text-muted">{e.questions.length} კითხვა: {e.questions[0]?.prompt || e.questions[0]?.answers[0]?.text}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setEditing(e.id)}>შეცვლა</Button>
                <DeleteButton path={`/api/admin/exercises/${e.id}`} question="წავშალო ეს სავარჯიშო?" />
              </div>
            )}
          </li>
        ))}
      </ol>
      {exercises.length === 0 && editing !== "new" && <p className="card p-6 text-center text-muted">სავარჯიშოები ჯერ არ არის. დაამატე პირველი, რომ მასალა გამოაქვეყნო.</p>}
      {editing === "new" && <div className="mt-3">{editor(emptyExercise())}</div>}
    </Section>
  );
}
