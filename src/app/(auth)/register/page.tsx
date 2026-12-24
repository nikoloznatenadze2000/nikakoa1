import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/forms";
import { inviteFrom } from "@/lib/friends";

export const metadata: Metadata = { title: "რეგისტრაცია" };
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ invite?: string }> }) {
  return <RegisterForm invite={inviteFrom((await searchParams).invite)} />;
}
