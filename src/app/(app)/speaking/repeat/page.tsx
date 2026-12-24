import type { Metadata } from "next";
import Link from "next/link";
import { RepeatPractice } from "@/components/speaking/repeat-practice";
import { EmptyState, PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { sentencesToRepeat } from "@/server/services/repeat";

export const metadata: Metadata = { title: "მოუსმინე და გაიმეორე" };

export default async function RepeatPage() {
  const { cefr, sentences } = await sentencesToRepeat(await requireUser());
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/speaking" className="text-primary underline-offset-4 hover:underline">საუბარი</Link>
      <div className="mt-3"><PageHeader title="მოუსმინე და გაიმეორე">მოუსმინე წინადადებას, ჩაწერე შენი ხმა და შეადარე ნიმუშს. დონე: {cefr}. ჩანაწერი მხოლოდ შენს მოწყობილობაზე რჩება და გვერდის დახურვისას იშლება.</PageHeader></div>
      {sentences.length > 0 ? <RepeatPractice key={sentences.map((s) => s.id).join()} sentences={sentences} renewable /> : <EmptyState title="წინადადებები ჯერ არ არის">ამ დონისთვის ჩანაწერები მალე დაემატება.</EmptyState>}
    </div>
  );
}
