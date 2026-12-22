import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { SpeechProvider } from "@/components/speech/speech-provider";
import { localDay, visibleStreak } from "@/lib/dates";
import { requireUser } from "@/server/auth/session";
import { speechConfig } from "@/server/services/speech";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const { profile } = user;
  return (
    <SpeechProvider config={{ ...speechConfig(), accent: profile.accent }}>
      <AppShell
        name={profile.displayName}
        level={profile.currentLevel}
        xp={profile.xp}
        streak={visibleStreak(profile.streak, profile.lastActiveDay, localDay(profile.timezone))}
        isAdmin={user.role === "ADMIN"}
      >
        {children}
      </AppShell>
    </SpeechProvider>
  );
}
