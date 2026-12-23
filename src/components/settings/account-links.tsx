"use client";

import { ChartNoAxesColumn, LayoutDashboard, LogOut } from "lucide-react";
import { ButtonLink, Button } from "@/components/ui/button";
import { useLogout } from "@/lib/use-logout";

/** On small screens the side menu is gone, so its last links live on the profile page. */
export function AccountLinks({ isAdmin }: { isAdmin: boolean }) {
  const logout = useLogout();
  return (
    <div className="flex flex-wrap gap-3 lg:hidden">
      <ButtonLink href="/progress" variant="secondary"><ChartNoAxesColumn className="size-5" aria-hidden />ჩემი პროგრესი</ButtonLink>
      {isAdmin && <ButtonLink href="/admin" variant="secondary"><LayoutDashboard className="size-5" aria-hidden />ადმინ პანელი</ButtonLink>}
      <Button variant="secondary" onClick={logout}><LogOut className="size-5" aria-hidden />გასვლა</Button>
    </div>
  );
}
