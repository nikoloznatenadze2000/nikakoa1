import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { LearnerShell } from "@/components/shell/learner-shell";
import { SpeechProvider } from "@/components/speech/speech-provider";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/server/auth/session";

/** Pages that anyone can read, so that search engines and shared links reach them. Learners see their usual menu. */
export default async function OpenLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (user) return <LearnerShell user={user}>{children}</LearnerShell>;
  return (
    // Server speech is for learners; visitors hear the voice of their browser.
    <SpeechProvider config={{ tts: false, stt: false, accent: "US" }}>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/"><Logo /></Link>
          <div className="flex gap-2">
            <ButtonLink href="/login" size="sm" variant="ghost">შესვლა</ButtonLink>
            <ButtonLink href="/register" size="sm">დაიწყე უფასოდ</ButtonLink>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6">{children}</main>
    </SpeechProvider>
  );
}
