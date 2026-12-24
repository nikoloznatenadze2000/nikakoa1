import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { ChatMessage } from "@/components/speaking/conversation";
import { LiveTutor } from "@/components/speaking/live/live-tutor";
import { topicTitle, type TurnFeedback } from "@/lib/speaking";
import { TUTOR_COOKIE, tutorById } from "@/lib/tutors";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { faceEnabled, prepareFace } from "@/server/services/face";
import { canHear } from "@/server/services/hearing";

export const metadata: Metadata = { title: "ცოცხალი საუბარი" };

export default async function LivePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const session = await db.speakingSession.findFirst({ where: { id: (await params).id, userId: user.id }, include: { messages: { orderBy: { createdAt: "asc" } } } });
  if (!session) notFound();
  if (session.endedAt) redirect(`/speaking/${session.id}`);
  const messages: ChatMessage[] = session.messages.map((m) => ({ id: m.id, role: m.role, text: m.text, feedback: m.feedback as unknown as TurnFeedback | null }));
  const tutor = tutorById((await cookies()).get(TUTOR_COOKIE)?.value);
  prepareFace(tutor);
  return <LiveTutor firstTutor={tutor} sessionId={session.id} title={topicTitle(session.topic)} initial={messages} videoFace={faceEnabled()} serverHearing={canHear()} />;
}
