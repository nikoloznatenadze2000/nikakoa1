"use client";

import { Flame, LayoutDashboard, LogOut, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLogout } from "@/lib/use-logout";
import { HeartsBadge } from "./hearts-badge";
import { isActive, NAV, PROGRESS, type NavItem } from "./nav";

interface Props {
  name: string;
  level: string;
  xp: number;
  streak: number;
  hearts: { count: number; nextAt: string | null } | null;
  isAdmin: boolean;
  children: ReactNode;
}

function NavLink({ item }: { item: NavItem }) {
  const active = isActive(item, usePathname());
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium transition-colors ${active ? "bg-white text-[#1b2f73]" : "text-cloth-ink hover:bg-white/10"}`}
    >
      <item.icon className="size-5 shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

export function AppShell({ name, level, xp, streak, hearts, isAdmin, children }: Props) {
  const pathname = usePathname();
  const logout = useLogout();

  const footer = (
    <div className="mt-4 space-y-1 border-t border-white/15 pt-4">
      {isAdmin && (
        <Link href="/admin" className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium text-cloth-ink hover:bg-white/10">
          <LayoutDashboard className="size-5" aria-hidden /> ადმინ პანელი
        </Link>
      )}
      <button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium text-cloth-ink hover:bg-white/10">
        <LogOut className="size-5" aria-hidden /> გასვლა
      </button>
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-surface focus:p-3">მთავარ შინაარსზე გადასვლა</a>

      <aside className="cloth sticky top-0 hidden h-dvh flex-col overflow-y-auto p-4 lg:flex">
        <Link href="/learn" className="mb-6 px-2 py-2"><Logo className="text-white" /></Link>
        <nav aria-label="მთავარი მენიუ" className="space-y-1">
          {[...NAV, PROGRESS].map((item) => <NavLink key={item.href} item={item} />)}
        </nav>
        <div className="mt-auto">{footer}</div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line bg-bg">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
            <Link href="/learn" aria-label="LinguaPro" className="lg:hidden"><Logo className="[&]:text-[0px] sm:[&]:text-xl" /></Link>
            <div className="ml-auto flex items-center gap-3.5 text-[15px] font-semibold sm:gap-5 tabular-nums">
              <span className="inline-flex items-center gap-1.5" title="დღეები ზედიზედ"><Flame className="size-5 text-saffron" aria-hidden />{streak}<span className="sr-only">დღე ზედიზედ</span></span>
              <HeartsBadge hearts={hearts} />
              <span className="inline-flex items-center gap-1.5"><Zap className="size-5 text-primary" aria-hidden />{xp} XP</span>
              <Link href="/settings" className="hidden items-center gap-2 sm:inline-flex">
                <span className="rounded-md bg-primary-soft px-2 py-1 text-sm text-primary">{level}</span>
                <span className="max-w-32 truncate">{name}</span>
              </Link>
            </div>
            <ThemeToggle className="text-muted hover:bg-sunken" />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">{children}</main>
      </div>

      <nav aria-label="სწრაფი მენიუ" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map((item) => {
          const active = isActive(item, pathname);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-medium min-[380px]:text-xs ${active ? "text-primary" : "text-muted"}`}>
              <item.icon className="size-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
