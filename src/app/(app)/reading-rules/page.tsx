import type { Metadata } from "next";
import Link from "next/link";
import { Marked } from "@/components/reading-rules/marked";
import { Badge, PageHeader, Section } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { READING_RULES, RULE_GROUPS } from "../../../../content/reading-rules";

export const metadata: Metadata = { title: "კითხვის წესები" };

export default async function ReadingRulesPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="კითხვის წესები">რომელი ასო როდის როგორ იკითხება: ახსნა ქართულად, მაგალითები ხმით და მოკლე ვარჯიში ყველა თემაზე.</PageHeader>
      <div className="space-y-9">
        {RULE_GROUPS.map((group) => (
          <Section key={group.key} title={group.ka}>
            <p className="-mt-2 mb-3 text-muted">{group.about}</p>
            <ol className="grid gap-3 md:grid-cols-2">
              {READING_RULES.filter((t) => t.group === group.key).map((t) => (
                <li key={t.slug}>
                  <Link href={`/reading-rules/${t.slug}`} className="card flex h-full items-center gap-4 p-4 transition-colors hover:border-primary">
                    <span aria-hidden className="grid h-16 w-24 shrink-0 place-items-center rounded-[10px] bg-primary-soft px-1 text-center text-lg leading-tight font-medium"><Marked>{t.sample}</Marked></span>
                    <span className="min-w-0"><span className="block text-[17px] leading-snug font-bold">{t.ka}</span><span className="mt-1 block text-[15px] text-muted">{t.summary}</span><span className="mt-2 block"><Badge>{t.cefr}</Badge></span></span>
                  </Link>
                </li>
              ))}
            </ol>
          </Section>
        ))}
      </div>
    </>
  );
}
