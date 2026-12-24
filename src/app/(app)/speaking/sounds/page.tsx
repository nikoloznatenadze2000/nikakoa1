import type { Metadata } from "next";
import Link from "next/link";
import { Marked } from "@/components/reading-rules/marked";
import { Badge, PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { HARD_SOUNDS } from "../../../../../content/hard-sounds";

export const metadata: Metadata = { title: "რთული ბგერები" };

export default async function HardSoundsPage() {
  await requireUser();
  return (
    <>
      <Link href="/speaking" className="text-primary underline-offset-4 hover:underline">საუბარი</Link>
      <div className="mt-3"><PageHeader title="რთული ბგერები">ბგერები, რომლებიც ქართულში არ გვაქვს და ამიტომ ადვილად გვერევა. ისწავლე, რას აკეთებს პირი, გაარჩიე ყურით და თქვი შენც.</PageHeader></div>
      <ol className="grid gap-3 md:grid-cols-2">
        {HARD_SOUNDS.map((t) => (
          <li key={t.slug}>
            <Link href={`/speaking/sounds/${t.slug}`} className="card flex h-full flex-col gap-3 p-5 transition-colors hover:border-primary">
              <span aria-hidden className="rounded-[10px] bg-primary-soft px-3 py-3 text-center text-xl font-medium"><Marked>{t.sample}</Marked></span>
              <span className="flex items-start justify-between gap-3"><span className="text-[17px] leading-snug font-bold">{t.ka}</span><Badge>{t.cefr}</Badge></span>
              <span className="text-[15px] text-muted">{t.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
