import type { ReactNode } from "react";
import { LearnerShell } from "@/components/shell/learner-shell";
import { requireUser } from "@/server/auth/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  return <LearnerShell user={await requireUser()}>{children}</LearnerShell>;
}
