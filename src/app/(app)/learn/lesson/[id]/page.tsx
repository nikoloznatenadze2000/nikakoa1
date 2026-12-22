import { Clock, Lock, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { WordCard } from "@/components/vocabulary/word-card";
import { SKILL_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { findLesson, getLearningPath } from "@/server/services/path";
import { wordsByIds } from "@/server/services/vocabulary";

export const metadata: Metadata = { title: "გაკვეთილი" };

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const found = findLesson(await getLearningPath(user), id);
  if (!found || found.lesson.state === "soon") notFound();
  const { lesson, unit, level } = found;
  const links = await db.lessonVocabulary.findMany({ where: { lessonId: id } });
  const words = await wordsByIds(user, links.map((l) => l.vocabularyId));
  const locked = lesson.state === "locked";

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/learn?level=${level.cefr}`} className="text-primary underline-offset-4 hover:underline">{level.cefr}, თავი {unit.order + 1}: {unit.titleKa}</Link>
        <div className="mt-3"><PageHeader title={lesson.titleKa}><span lang="en">{lesson.titleEn}</span></PageHeader></div>
        <div className="card space-y-4 p-5">
          <p className="flex gap-3 text-lg"><Target className="mt-1 size-5 shrink-0 text-primary" aria-hidden /><span><strong>მიზანი:</strong> {lesson.objectiveKa}</span></p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{SKILL_KA[lesson.focus]}</Badge>
            <Badge><Clock className="size-4" aria-hidden />{lesson.minutes} წთ</Badge>
            {lesson.bestScore !== null && <Badge tone="good">საუკეთესო შედეგი {lesson.bestScore}%</Badge>}
          </div>
          {locked ? (
            <Notice tone="saffron"><Lock className="mr-1 inline size-4" aria-hidden /> გაკვეთილი გაიხსნება წინა გაკვეთილის დასრულების შემდეგ.</Notice>
          ) : (
            <div className="flex flex-wrap gap-3">
              <ButtonLink size="lg" href={`/play?kind=LESSON&ref=${lesson.id}`}>{lesson.state === "completed" ? "გაიმეორე გაკვეთილი" : "დაიწყე გაკვეთილი"}</ButtonLink>
              {lesson.state === "completed" && <ButtonLink size="lg" variant="secondary" href={`/play?kind=LESSON_TEST&ref=${lesson.id}`}>გაკვეთილის ტესტი</ButtonLink>}
            </div>
          )}
        </div>
      </div>
      {words.length > 0 && (
        <Section title="გაკვეთილის სიტყვები">
          <ul className="grid gap-3 md:grid-cols-2">{words.map((w) => <li key={w.id}><WordCard word={w} /></li>)}</ul>
        </Section>
      )}
    </div>
  );
}
