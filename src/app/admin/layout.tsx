import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "ადმინ პანელი", robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-dvh">
      <header className="cloth">
        <div className="flex min-h-16 flex-wrap items-center gap-x-4 px-4 sm:px-6">
          <Link href="/admin"><Logo className="text-white" /></Link>
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-sm font-medium">ადმინი</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-sm sm:inline">{user.profile.displayName}</span>
            <Link href="/dashboard" className="flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium hover:bg-white/10">საიტზე დაბრუნება</Link>
            <ThemeToggle className="text-white hover:bg-white/10" />
          </div>
        </div>
      </header>
      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="border-b border-line bg-surface pt-3 lg:min-h-[calc(100dvh-4rem)] lg:border-r lg:border-b-0 lg:pt-0"><AdminNav /></div>
        <main id="main" className="min-w-0 px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
