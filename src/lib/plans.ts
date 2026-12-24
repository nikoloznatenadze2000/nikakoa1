import type { Cefr, PlanTier } from "@/generated/prisma/enums";
import { CEFR_ORDER } from "./labels";

export interface PlanLimits {
  lessonsPerDay: number | null;
  aiSessionsPerDay: number;
  aiMessagesPerDay: number;
  aiReviewsPerDay: number;
  /** Video faces are billed by the minute, so they are counted apart from conversations. */
  aiFacesPerDay: number;
  levels: Cefr[];
  premiumContent: boolean;
  detailedAnalytics: boolean;
}

/** Single source of truth for what each plan allows. AI caps on Premium are the fair-use limits. */
export const PLANS: Record<PlanTier, PlanLimits> = {
  FREE: {
    lessonsPerDay: 5,
    aiSessionsPerDay: 2,
    aiMessagesPerDay: 20,
    aiReviewsPerDay: 3,
    aiFacesPerDay: 3,
    levels: ["A1", "A2", "B1"],
    premiumContent: false,
    detailedAnalytics: false,
  },
  PREMIUM: {
    lessonsPerDay: null,
    aiSessionsPerDay: 30,
    aiMessagesPerDay: 300,
    aiReviewsPerDay: 40,
    aiFacesPerDay: 20,
    levels: CEFR_ORDER,
    premiumContent: true,
    detailedAnalytics: true,
  },
};

export function effectiveTier(sub: { tier: PlanTier; status: string; currentPeriodEnd: Date | null } | null, now = new Date()): PlanTier {
  if (!sub || sub.tier !== "PREMIUM" || sub.status === "EXPIRED") return "FREE";
  // A canceled plan stays usable until the paid period runs out.
  if (sub.currentPeriodEnd && sub.currentPeriodEnd < now) return "FREE";
  return sub.status === "CANCELED" && !sub.currentPeriodEnd ? "FREE" : "PREMIUM";
}
