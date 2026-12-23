import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmPlayer } from "@/components/films/film-player";
import { Badge, PageHeader } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { parseSubtitles } from "@/lib/subtitles";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { glossesFor } from "@/server/services/gloss";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "ფილმები" };

export default async function FilmPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const clip = await db.filmClip.findFirst({ where: { id, isPublished: true } });
  if (!clip) notFound();
  const parsed = parseSubtitles(clip.subtitles);
  const lines = Array.isArray(parsed) ? parsed : [];
  const [glosses, scores] = await Promise.all([glossesFor(user, lines.map((l) => l.en)), bestScores(user.id, "FILM")]);
  const score = scores.get(id);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/films" className="text-primary underline-offset-4 hover:underline">ფილმები</Link>
        <div className="mt-3"><PageHeader title={clip.titleKa}><span lang="en">{clip.titleEn}</span></PageHeader></div>
        <div className="flex flex-wrap items-center gap-2"><Badge tone="primary">{clip.cefr}</Badge><Badge>{clip.film}</Badge>{score !== undefined && <Badge tone="good">შედეგი {score}%</Badge>}</div>
        {clip.aboutKa && <p className="mt-3 text-lg">{clip.aboutKa}</p>}
      </div>
      <FilmPlayer title={clip.titleKa} videoUrl={clip.videoUrl} posterUrl={clip.posterUrl} lines={lines} glosses={glosses} />
      <ButtonLink size="lg" href={`/play?kind=FILM&ref=${id}`}>{score === undefined ? "უპასუხე კითხვებს" : "უპასუხე თავიდან"}</ButtonLink>
      <p className="text-sm text-muted">{clip.film}. {clip.credit}{clip.sourceUrl && <> <a href={clip.sourceUrl} target="_blank" rel="noreferrer" className="underline">სრული ფილმი</a></>}</p>
    </div>
  );
}
