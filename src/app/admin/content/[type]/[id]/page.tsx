import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/actions";
import { ContentForm } from "@/components/admin/content-form";
import type { ExerciseDraft } from "@/components/admin/exercise-editor";
import { ExerciseList } from "@/components/admin/exercise-list";
import { PageHeader } from "@/components/ui";
import { findResource } from "@/lib/admin/resources";
import { requireAdmin } from "@/server/auth/session";
import { getContent, refOptions } from "@/server/services/admin/content";
import { listExercises, type AdminExercise } from "@/server/services/admin/exercises";

const toDraft = (e: AdminExercise): ExerciseDraft & { id: string } => ({
  id: e.id, type: e.type, skill: e.skill, purpose: e.purpose, instructionKa: e.instructionKa, passage: e.passage ?? "", points: e.points, audioId: e.audioId ?? "",
  questions: e.questions.map((q) => ({
    id: q.id, prompt: q.prompt, promptKa: q.promptKa ?? "", emoji: q.emoji ?? "", imageUrl: q.imageUrl ?? "", explanationKa: q.explanationKa, minWords: q.minWords,
    answers: q.answers.map((a) => ({ text: a.text, isCorrect: a.isCorrect })),
  })),
});

export default async function EditContentPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  await requireAdmin();
  const { type, id } = await params;
  const resource = findResource(type);
  const item = resource && (await getContent(resource, id));
  if (!resource || !item) notFound();
  const parent = resource.parent && (item.values[resource.parent.field] as string);
  const backHref = `/admin/content/${resource.slug}${parent ? `?parent=${parent}` : ""}`;
  const exercises = resource.exercises ? (await listExercises(resource.exercises, id)).map(toDraft) : [];
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <PageHeader title={item.title} action={<DeleteButton path={`/api/admin/content/${resource.slug}/${id}`} question={`წავშალო „${item.title}“?`} after={backHref} />}>{resource.one}</PageHeader>
        <ContentForm resource={resource.slug} id={id} values={item.values} options={await refOptions(resource)} backHref={backHref} />
      </div>
      {resource.exercises && <ExerciseList exercises={exercises} parent={resource.exercises} parentId={id} parentHasAudio={resource.slug === "listening" && Boolean(item.values.audioId)} />}
    </div>
  );
}
