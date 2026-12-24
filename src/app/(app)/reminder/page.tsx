import type { Metadata } from "next";
import Link from "next/link";
import { ReminderForm } from "@/components/reminder/reminder-form";
import { PageHeader, Section } from "@/components/ui";
import { localDay } from "@/lib/dates";
import { requireUser } from "@/server/auth/session";
import { env } from "@/server/env";

export const metadata: Metadata = { title: "შეხსენება" };

export default async function ReminderPage() {
  const { profile } = await requireUser();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link href="/dashboard" className="text-primary underline-offset-4 hover:underline">მიზნები</Link>
        <div className="mt-3"><PageHeader title="შეხსენება">აირჩიე, როდის გირჩევნია სწავლა, და დაამატე შენს კალენდარში. შეგახსენებს კალენდარი, საიტი თუ დახურულია, მაშინაც.</PageHeader></div>
        <ReminderForm today={localDay(profile.timezone).toISOString().slice(0, 10)} site={env().APP_URL.replace(/\/$/, "")} timezone={profile.timezone} />
      </div>
      <Section title="როგორ მუშაობს">
        <ul className="list-disc space-y-2 pl-5">
          <li>Android-ზე აირჩიე Google Calendar და გახსნილ გვერდზე შეინახე მოვლენა. შეტყობინების დროს შენი კალენდრის პარამეტრები განსაზღვრავს.</li>
          <li>iPhone-ზე ფაილი გახსენი და დაამატე კალენდარში. შეხსენება ზუსტად არჩეულ დროს მოვა.</li>
          <li>გამოსართავად ან დროის შესაცვლელად მოვლენა კალენდარში წაშალე ან შეცვალე. საიტი მას ვერ ხედავს.</li>
        </ul>
      </Section>
    </div>
  );
}
