import type { ReactNode } from "react";
import { SpeechProvider } from "@/components/speech/speech-provider";
import { requireUser } from "@/server/auth/session";
import { speechConfig } from "@/server/services/speech";

/** Exercises and their results fill the screen: no menu, nothing to wander off to. */
export default async function FocusLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <SpeechProvider config={{ ...speechConfig(), accent: user.profile.accent }}>
      <main id="main" className="min-h-dvh">{children}</main>
    </SpeechProvider>
  );
}
