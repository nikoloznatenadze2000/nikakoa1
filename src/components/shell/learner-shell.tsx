import type { ReactNode } from "react";
import { SpeechProvider } from "@/components/speech/speech-provider";
import { localDay, visibleStreak } from "@/lib/dates";
import type { CurrentUser } from "@/server/auth/session";
import { heartsOf } from "@/server/services/hearts";
import { speechConfig } from "@/server/services/speech";
import { AppShell } from "./app-shell";

/** The menu and the counters around every page of a signed-in learner. */
export function LearnerShell({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const { profile } = user;
  const hearts = heartsOf(user);
  return (
    <SpeechProvider config={{ ...speechConfig(), accent: profile.accent }}>
      <AppShell
        name={profile.displayName}
        level={profile.currentLevel}
        xp={profile.xp}
        streak={visibleStreak(profile, localDay(profile.timezone))}
        hearts={hearts && { count: hearts.count, nextAt: hearts.nextAt?.toISOString() ?? null }}
        isAdmin={user.role === "ADMIN"}
      >
        {children}
      </AppShell>
    </SpeechProvider>
  );
}
