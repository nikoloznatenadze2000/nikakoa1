"use client";

import { useRouter } from "next/navigation";
import type { LearningGoal } from "@/generated/prisma/enums";
import { Notice } from "@/components/ui";
import { api } from "@/lib/api";
import { GOAL_ORDER, GOALS } from "@/lib/goals";
import { useAction } from "@/lib/use-action";

/** Asks once; afterwards the goal is changed in the profile. */
export function GoalPicker() {
  const router = useRouter();
  const { busy, error, run } = useAction();
  async function choose(goal: LearningGoal) {
    if (await run(() => api("/api/profile", { method: "PATCH", body: { goal } }))) router.refresh();
  }
  return (
    <div className="space-y-3">
      <div role="group" aria-label="სწავლის მიზანი" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {GOAL_ORDER.map((goal) => (
          <button key={goal} type="button" disabled={busy} onClick={() => choose(goal)} className="card flex min-h-14 items-center gap-3 p-4 text-left font-semibold transition-colors hover:border-primary disabled:opacity-50">
            <span aria-hidden className="text-2xl">{GOALS[goal].emoji}</span>{GOALS[goal].titleKa}
          </button>
        ))}
      </div>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </div>
  );
}
