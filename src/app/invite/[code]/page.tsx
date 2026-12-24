import type { Metadata } from "next";
import Link from "next/link";
import { AcceptInvite } from "@/components/friends/accept-invite";
import { Logo } from "@/components/logo";
import { Mascot } from "@/components/mascot";
import { EmptyState } from "@/components/ui";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/server/auth/session";
import { inviter } from "@/server/services/friends";

export const metadata: Metadata = { title: "მოწვევა", robots: { index: false } };

/** Opened from a friend's link, signed in or not. */
export default async function InvitePage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ next?: string }> }) {
  const [{ code }, { next }, user] = await Promise.all([params, searchParams, getCurrentUser()]);
  const from = await inviter(code);
  const placement = next === "placement";
  return (
    <main className="mx-auto min-h-dvh max-w-xl px-5 py-8">
      <Link href="/" className="mb-10 inline-block"><Logo /></Link>
      {!from ? (
        <EmptyState title="მოწვევის ბმული აღარ მუშაობს" action={<ButtonLink href={user ? "/friends" : "/"}>გაგრძელება</ButtonLink>}>სთხოვე მეგობარს, ახალი ბმული გამოგიგზავნოს.</EmptyState>
      ) : from.userId === user?.id ? (
        <EmptyState title="ეს შენი ბმულია" action={<ButtonLink href="/friends">მეგობრები</ButtonLink>}>გაუგზავნე მეგობარს, რომ დაგიმატოს.</EmptyState>
      ) : (
        <div className="card space-y-5 p-6 sm:p-8">
          <Mascot mood="happy" className="size-24" />
          <h1 className="text-2xl font-bold break-words">{from.displayName} გეპატიჟება</h1>
          <p>ისწავლეთ ინგლისური ერთად: კვირის მიზანი საერთო გექნებათ და ორივეს XP დაემატება. {from.displayName} დაინახავს შენს სახელს, დონეს და კვირის XP-ს.</p>
          {user ? <AcceptInvite code={code} next={placement ? "/placement" : "/friends"} skip={placement ? "/placement" : "/learn"} /> : (
            <div className="flex flex-wrap gap-3">
              <ButtonLink size="lg" href={`/register?invite=${code}`}>უფასო რეგისტრაცია</ButtonLink>
              <ButtonLink size="lg" variant="secondary" href={`/login?invite=${code}`}>უკვე მაქვს ანგარიში</ButtonLink>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
