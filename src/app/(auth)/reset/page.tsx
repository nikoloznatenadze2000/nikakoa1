import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResetForm } from "@/components/auth/reset-form";
import { inviteFrom } from "@/lib/friends";
import { emailEnabled, smsEnabled } from "@/server/messages";

export const metadata: Metadata = { title: "პაროლის აღდგენა" };
export default async function ResetPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  if (!emailEnabled() && !smsEnabled()) redirect("/login");
  return <ResetForm invite={inviteFrom((await searchParams).invite)} byPhone={smsEnabled()} />;
}
