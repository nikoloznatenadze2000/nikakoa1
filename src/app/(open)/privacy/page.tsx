import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, Section } from "@/components/ui";
import { env } from "@/server/env";
import { openPage } from "@/server/site";

export const generateMetadata = () => openPage({ title: "კონფიდენციალურობის პოლიტიკა", description: "რა მონაცემებს ინახავს LinguaPro, რისთვის და როგორ წაშალო ისინი.", path: "/privacy" });

const List = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>;

/** Keep this in step with what the site stores and with the services in README.md. Google Play links here. */
export default function PrivacyPage() {
  const email = env().CONTACT_EMAIL;
  const contact = email && <a href={`mailto:${email}`} className="font-semibold text-primary underline underline-offset-4">{email}</a>;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="კონფიდენციალურობის პოლიტიკა">LinguaPro-ს საიტი და აპი. ბოლო ცვლილება: 2026 წლის 28 დეკემბერი.</PageHeader>
      <Section title="რას ვინახავთ">
        <List>
          <li>სახელს, ელფოსტას ან ტელეფონის ნომერს და დაშიფრულ პაროლს.</li>
          <li>სწავლის მონაცემებს: დონეს, მიზანს, პასუხებს, ქულებს, ლექსიკონს და დროის სარტყელს.</li>
          <li>შენს ნაწერებს და AI მასწავლებელთან საუბრის ტექსტს.</li>
          <li>შესვლის მონაცემებს: ბრაუზერის ტიპს და, მცირე ხნით, IP მისამართს, რომ ანგარიშები დავიცვათ.</li>
        </List>
        <p className="mt-3">შენი ხმის ჩანაწერს არ ვინახავთ. რეკლამა და სარეკლამო თვალთვალი არ გვაქვს და მონაცემებს არ ვყიდით.</p>
      </Section>
      <Section title="ვის ეგზავნება">
        <List>
          <li><strong>Render</strong> (აშშ): აქ მუშაობს საიტი და ინახება მონაცემთა ბაზა.</li>
          <li><strong>Brevo</strong> და <strong>sender.ge</strong>: შენი ელფოსტა ან ნომერი, რომ დადასტურების კოდი გამოგიგზავნოთ.</li>
          <li><strong>Anthropic</strong>: AI საუბრისა და ნაწერის ტექსტი, რომ პასუხი და შეფასება მიიღო.</li>
          <li><strong>Anam</strong>: მასწავლებლის სათქმელი ტექსტი ვიდეოსაუბრისას. შენი ხმა იქ არ იგზავნება.</li>
          <li><strong>მეტყველების ამოცნობა</strong>: როცა მიკროფონს რთავ, ხმას ტექსტად აქცევს შენი ბრაუზერის სერვისი (მაგალითად, Google) ან ჩვენი მომწოდებელი, როგორიცაა Microsoft Azure.</li>
        </List>
        <p className="mt-3">სხვა მოსწავლეები რეიტინგში ხედავენ მხოლოდ შენს სახელსა და ქულებს. რეიტინგიდან გამოსვლა პარამეტრებში შეგიძლია. შენს ქულებს მეგობრებიც ხედავენ, თუ მათ დაიმატებ.</p>
      </Section>
      <Section title="რამდენ ხანს ინახება და როგორ წაშალო">
        <p>მონაცემები ინახება, სანამ ანგარიში გაქვს. წაშლა ნებისმიერ დროს შეგიძლია: <Link href="/delete-account" className="font-semibold text-primary underline underline-offset-4">როგორ წავშალო ანგარიში</Link>.</p>
      </Section>
      <Section title="ასაკი">
        <p>LinguaPro განკუთვნილია 13 წლიდან.</p>
      </Section>
      {contact && <Section title="კონტაქტი"><p>კითხვა გაქვს შენს მონაცემებზე? მოგვწერე: {contact}</p></Section>}
      <section lang="en" className="space-y-3 border-t border-line pt-6 text-muted">
        <h2 className="text-lg font-bold text-ink">Privacy policy in English</h2>
        <p>LinguaPro stores your name, email address or phone number, hashed password, learning activity, writing, and the text of your conversations with the AI tutor. For security it also stores your browser type and, for a short time, your IP address. Voice recordings are not stored. There are no ads or ad tracking, and data is not sold.</p>
        <p>Data is hosted by Render in the United States. Brevo and sender.ge receive your email address or phone number to send confirmation codes. The text of AI conversations and writing is sent to Anthropic to produce replies and feedback. During video calls Anam receives the tutor’s lines, not your voice. When you turn on the microphone, speech is turned into text by your browser’s service (for example Google) or by our provider, such as Microsoft Azure.</p>
        <p>Other learners can see your name and points in the league, which you can leave in the settings, and friends you add can see your points. Data is kept while you have an account. You can <Link href="/delete-account" className="underline underline-offset-4">delete your account</Link> at any time. LinguaPro is meant for people aged 13 and over.{contact && <> Contact: {contact}</>}</p>
      </section>
    </div>
  );
}
