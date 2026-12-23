import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BilingualText } from "@/components/bilingual-text";
import { Markdown } from "@/components/markdown";
import { Badge, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { READING_KIND_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { glossesFor } from "@/server/services/gloss";
import { bestScores } from "@/server/services/scores";

export const metadata: Metadata = { title: "კითხვა" };

export default async function ReadingTextPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const text = await db.readingText.findFirst({ where: { id, isPublished: true } });
  if (!text) notFound();
  const [glosses, scores] = await Promise.all([glossesFor(user, [text.body]), bestScores(user.id, "READING")]);
  const score = scores.get(id);
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/reading" className="text-primary underline-offset-4 hover:underline">კითხვა</Link>
        <div className="mt-3"><PageHeader title={text.titleKa}><span lang="en">{text.titleEn}</span></PageHeader></div>
        <div className="flex flex-wrap gap-2"><Badge tone="primary">{text.cefr}</Badge><Badge>{READING_KIND_KA[text.kind]}</Badge>{score !== undefined && <Badge tone="good">შედეგი {score}%</Badge>}</div>
      </div>
      <p className="text-muted">შეეხე ნებისმიერ სიტყვას და ნახავ მის და მთელი წინადადების თარგმანს.</p>
      <BilingualText en={text.body} ka={text.bodyKa} glosses={glosses} />
      {text.grammarNotesKa && <Section title="გრამატიკა ტექსტში"><div className="card p-5"><Markdown>{text.grammarNotesKa}</Markdown></div></Section>}
      <ButtonLink size="lg" href={`/play?kind=READING&ref=${id}`}>{score === undefined ? "უპასუხე კითხვებს" : "უპასუხე თავიდან"}</ButtonLink>
    </div>
  );
}
