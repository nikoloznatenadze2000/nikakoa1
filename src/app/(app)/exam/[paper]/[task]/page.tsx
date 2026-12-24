import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamEssay } from "@/components/exam/essay";
import { ExamTaskForm } from "@/components/exam/task-form";
import { Badge, PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { recordingUrls } from "@/server/services/recordings";
import { EXAM_PAPERS, examClip, findTask, optionsOf } from "../../../../../../content/exam";

export const metadata: Metadata = { title: "ეროვნული გამოცდა" };

export default async function ExamTaskPage({ params }: { params: Promise<{ paper: string; task: string }> }) {
  await requireUser();
  const { paper, task: n } = await params;
  const task = findTask(paper, Number(n));
  if (!task) notFound();
  const recording = examClip(task);
  const { audio } = recording ? await recordingUrls({ audio: recording }) : {};
  const next = findTask(paper, task.n + 1);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/exam" className="text-primary underline-offset-4 hover:underline">ეროვნული გამოცდა</Link>
      <div className="mt-3"><PageHeader title={`${task.n}. ${task.titleKa}`}>{task.aboutKa}</PageHeader></div>
      <div className="mb-6 flex flex-wrap gap-2"><Badge tone="primary">{EXAM_PAPERS.find((p) => p.id === paper)!.titleKa}</Badge><Badge>{task.points} ქულა</Badge></div>
      {task.essay ? (
        <ExamEssay {...task.essay} draftKey={`exam:${paper}`} />
      ) : (
        // The answers stay on the server until the learner has checked theirs.
        <ExamTaskForm
          key={`${paper}/${task.n}`}
          paper={paper}
          task={task.n}
          audio={audio}
          listening={task.script !== undefined}
          text={task.text}
          lettered={task.lettered}
          bank={task.bank}
          items={task.items.map((item) => ({ prompt: item.prompt, options: optionsOf(task, item) }))}
          nextHref={next ? `/exam/${paper}/${next.n}` : undefined}
        />
      )}
    </div>
  );
}
