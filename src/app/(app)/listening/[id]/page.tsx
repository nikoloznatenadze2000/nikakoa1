import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccentPlayer } from "@/components/audio/accent-player";
import { BilingualText } from "@/components/bilingual-text";
import { Badge, Notice, PageHeader, Section } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { WordCard } from "@/components/vocabulary/word-card";
import { LISTENING_KIND_KA } from "@/lib/labels";
import { PLANS } from "@/lib/plans";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { audioUrl } from "@/server/services/audio-url";
import { glossesFor } from "@/server/services/gloss";
import { recordingUrls } from "@/server/services/recordings";
import { bestScores } from "@/server/services/scores";
import { wordsByIds } from "@/server/services/vocabulary";
import { otherAccentClip } from "../../../../../content/audio";

export const metadata: Metadata = { title: "მოსმენა" };

export default async function ListeningItemPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const item = await db.listeningItem.findFirst({ where: { id, isPublished: true }, include: { vocabulary: true } });
  if (!item) notFound();
  const locked = item.isPremium && !PLANS[user.tier].premiumContent;
  const score = (await bestScores(user.id, "LISTENING")).get(id);
  // The transcript would give the answers away, so it is only sent after the exercise.
  const finished = score !== undefined;
  const glosses = finished ? await glossesFor(user, [item.transcript]) : {};
  const second = otherAccentClip(item);
  const { other } = second && !locked ? await recordingUrls({ other: second }) : {};
  const words = finished ? await wordsByIds(user, item.vocabulary.map((v) => v.vocabularyId)) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/listening" className="text-primary underline-offset-4 hover:underline">მოსმენა</Link>
        <div className="mt-3"><PageHeader title={item.titleKa}><span lang="en">{item.titleEn}</span></PageHeader></div>
        <div className="flex flex-wrap gap-2"><Badge tone="primary">{item.cefr}</Badge><Badge>{LISTENING_KIND_KA[item.kind]}</Badge><Badge>{other ? "ორი აქცენტი" : item.accent === "GB" ? "ბრიტანული აქცენტი" : "ამერიკული აქცენტი"}</Badge>{finished && <Badge tone="good">შედეგი {score}%</Badge>}</div>
      </div>
      {locked ? (
        <Notice tone="saffron">ეს ჩანაწერი პრემიუმ გეგმაშია. <Link href="/settings#plan" className="font-semibold underline">ნახე გეგმები</Link></Notice>
      ) : (
        <>
          {item.audioId ? <AccentPlayer label={item.titleKa} accent={item.accent} src={audioUrl(item.audioId)} other={other} /> : <Notice tone="bad">ამ ჩანაწერს აუდიო ჯერ არ აქვს.</Notice>}
          <ButtonLink size="lg" href={`/play?kind=LISTENING&ref=${id}`}>{finished ? "უპასუხე თავიდან" : "უპასუხე კითხვებს"}</ButtonLink>
          {finished ? (
            <>
              <Section title="ტრანსკრიპტი"><div id="transcript" className="scroll-mt-20"><BilingualText en={item.transcript} ka={item.transcriptKa} glosses={glosses} /></div></Section>
              {words.length > 0 && <Section title="სიტყვები ჩანაწერიდან"><ul className="grid gap-3 md:grid-cols-2">{words.map((w) => <li key={w.id}><WordCard word={w} /></li>)}</ul></Section>}
            </>
          ) : (
            <p className="text-muted">ტრანსკრიპტი და სიტყვები კითხვებზე პასუხის შემდეგ გაიხსნება.</p>
          )}
        </>
      )}
    </div>
  );
}
