import type { Metadata } from "next";
import Link from "next/link";
import { LibraryItem } from "@/components/library-item";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/server/auth/session";
import { ESSAYS } from "../../../../../content/essays";

export const metadata: Metadata = { title: "ესეს ვარჯიში" };

export default async function EssaysPage() {
  await requireUser();
  return (
    <>
      <Link href="/exam" className="text-primary underline-offset-4 hover:underline">ეროვნული გამოცდა</Link>
      <div className="mt-3"><PageHeader title="ესეს ვარჯიში">ესე გამოცდაზე 16 ქულაა. აირჩიე თემა, დაგეგმე, დაწერე 120-170 სიტყვა და შეადარე ნიმუშს.</PageHeader></div>
      <ul className="grid gap-3 md:grid-cols-2">
        {ESSAYS.map((e) => <li key={e.slug}><LibraryItem href={`/exam/essay/${e.slug}`} title={e.titleKa} subtitle={e.topicKa} badges={[`${e.min}-${e.max} სიტყვა`]} /></li>)}
      </ul>
    </>
  );
}
