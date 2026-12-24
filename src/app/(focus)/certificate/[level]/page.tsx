import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/certificate/print-button";
import { Logo } from "@/components/logo";
import { Mascot } from "@/components/mascot";
import { CEFR_KA } from "@/lib/labels";
import { requireUser } from "@/server/auth/session";
import { listCertificates } from "@/server/services/certificates";

export const metadata: Metadata = { title: "სერტიფიკატი" };

export default async function CertificatePage({ params }: { params: Promise<{ level: string }> }) {
  const user = await requireUser();
  const { level } = await params;
  const certificate = (await listCertificates(user.id)).find((c) => c.level === level);
  if (!certificate) notFound();
  const { displayName, timezone } = user.profile;
  const date = new Intl.DateTimeFormat("ka", { dateStyle: "long", timeZone: timezone }).format(certificate.passedAt);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 print:max-w-none print:p-0">
      <style>{"@page { size: A4 landscape; margin: 10mm; }"}</style>
      <Link href="/progress" className="inline-block text-primary underline-offset-4 hover:underline print:hidden">ჩემი პროგრესი</Link>
      {/* Paper stays paper in the dark theme. */}
      <article data-theme="light" className="cloth rounded-[14px] p-3 [print-color-adjust:exact] sm:p-5 print:rounded-none">
        <div className="flex flex-col items-center gap-5 rounded-[10px] bg-surface px-5 py-8 text-center text-ink sm:px-10 sm:py-12 print:py-8">
          <Logo />
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">სერტიფიკატი</h1>
            <p lang="en" className="mt-1 text-muted">Certificate</p>
          </div>
          <div className="max-w-full">
            <p className="text-muted">გადაეცემა</p>
            <p className="mt-1 text-3xl font-bold break-words text-primary sm:text-5xl">{displayName}</p>
          </div>
          <p className="max-w-xl text-lg">ინგლისური ენის <strong>{level}</strong> დონის ({CEFR_KA[certificate.level]}) გამოცდის წარმატებით ჩაბარებისთვის</p>
          <Mascot mood="cheer" className="size-24" />
          <dl className="flex flex-wrap justify-center gap-x-12 gap-y-4">
            {[["დონე", level], ["ქულა", `${certificate.score}%`], ["თარიღი", date]].map(([label, value]) => <div key={label} className="flex flex-col-reverse"><dt className="text-sm text-muted">{label}</dt><dd className="text-xl font-bold tabular-nums">{value}</dd></div>)}
          </dl>
          <p className="max-w-xl text-sm text-muted">ეს LinguaPro-ს საკუთარი გამოცდაა. სერტიფიკატი აჩვენებს საიტზე მიღწეულ შედეგს და არ ცვლის ოფიციალურ საერთაშორისო გამოცდას.</p>
        </div>
      </article>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 print:hidden">
        <PrintButton />
        <p className="text-muted">PDF-ად შესანახად ბეჭდვის ფანჯარაში აირჩიე „Save as PDF“. სახელი <Link href="/settings" className="text-primary underline underline-offset-4">პროფილში</Link> შეგიძლია შეცვალო.</p>
      </div>
    </div>
  );
}
