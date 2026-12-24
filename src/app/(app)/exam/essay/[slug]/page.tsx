import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamEssay } from "@/components/exam/essay";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { findEssay } from "../../../../../../content/essays";

export const metadata: Metadata = { title: "ესეს ვარჯიში" };

export default async function EssayPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const essay = findEssay((await params).slug);
  if (!essay) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/exam/essay" className="text-primary underline-offset-4 hover:underline">ესეს თემები</Link>
      <div className="mt-3"><PageHeader title={essay.titleKa} /></div>
      <ExamEssay key={essay.slug} essay={essay} />
    </div>
  );
}
