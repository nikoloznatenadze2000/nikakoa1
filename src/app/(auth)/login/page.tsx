import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/forms";
import { inviteFrom } from "@/lib/friends";
import { emailEnabled, smsEnabled } from "@/server/messages";

export const metadata: Metadata = { title: "შესვლა" };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  return <LoginForm invite={inviteFrom((await searchParams).invite)} byPhone={smsEnabled()} canReset={emailEnabled() || smsEnabled()} />;
}
