import type { Metadata } from "next";
import { PlacementTest } from "@/components/placement/placement-test";
import { PLANS } from "@/lib/plans";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "დონის ტესტი" };

export default async function PlacementPage() {
  const user = await requireUser();
  return <PlacementTest allowedLevels={PLANS[user.tier].levels} />;
}
