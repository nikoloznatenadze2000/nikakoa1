import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Conversation, type ChatMessage } from "@/components/speaking/conversation";
import { SpeakingReportView } from "@/components/speaking/report";
import { SPEAKING_MODE_KA } from "@/lib/labels";
import { SCENARIOS, type SpeakingReport, type TurnFeedback } from "@/lib/speaking";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "საუბარი" };

export default async function SpeakingSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const session = await db.speakingSession.findFirst({ where: { id: (await params).id, userId: user.id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!session) notFound();
  const title = SCENARIOS.find((s) => s.setting === session.topic)?.titleKa ?? session.topic.replace("Free conversation about: ", "");
  const messages: ChatMessage[] = session.messages.map((m) => ({ id: m.id, role: m.role, text: m.text, feedback: m.feedback as unknown as TurnFeedback | null }));
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/speaking" className="text-primary underline-offset-4 hover:underline">საუბარი</Link>
      <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-1 mb-6 text-muted">{SPEAKING_MODE_KA[session.mode]}, {session.cefr}</p>
      {session.report && <SpeakingReportView report={session.report as unknown as SpeakingReport} />}
      <Conversation sessionId={session.id} initial={messages} finished={session.endedAt !== null} />
    </div>
  );
}
