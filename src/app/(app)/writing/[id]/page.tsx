import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, PageHeader } from "@/components/ui";
import { WritingEditor } from "@/components/writing/editor";
import { WRITING_KIND_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "წერა" };

export default async function WritingPromptPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const prompt = await db.writingPrompt.findFirst({ where: { id: (await params).id, isPublished: true } });
  if (!prompt) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/writing" className="text-primary underline-offset-4 hover:underline">წერა</Link>
      <div className="mt-3"><PageHeader title={prompt.titleKa} /></div>
      <div className="mb-6 flex flex-wrap gap-2"><Badge tone="primary">{prompt.cefr}</Badge><Badge>{WRITING_KIND_KA[prompt.kind]}</Badge></div>
      <div className="mb-6 border-l-4 border-saffron pl-4"><p lang="en" className="text-lg font-medium">{prompt.promptEn}</p><p className="mt-1 text-muted">{prompt.promptKa}</p></div>
      <WritingEditor promptId={prompt.id} minWords={prompt.minWords} maxWords={prompt.maxWords} />
    </div>
  );
}
