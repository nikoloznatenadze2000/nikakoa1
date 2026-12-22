import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/server/auth/session";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="grid min-h-dvh lg:grid-cols-[5fr_7fr]">
      <div className="cloth flex flex-col justify-between p-6 lg:p-10">
        <Link href="/"><Logo className="text-white" /></Link>
        <p className="hidden max-w-sm text-3xl leading-snug font-bold text-white lg:block">ყოველდღე ცოტა. ერთ თვეში უკვე იგრძნობ.</p>
        <span />
      </div>
      <div className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </main>
  );
}
