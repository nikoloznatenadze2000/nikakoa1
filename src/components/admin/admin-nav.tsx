"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS: { label: string; items: [href: string, label: string][] }[] = [
  { label: "მართვა", items: [["/admin", "სტატისტიკა"], ["/admin/users", "მომხმარებლები"]] },
  { label: "კურსი", items: [["/admin/content/courses", "კურსები"], ["/admin/content/levels", "დონეები"], ["/admin/content/units", "თავები"], ["/admin/content/lessons", "გაკვეთილები"], ["/admin/content/assessments", "ტესტები"]] },
  { label: "მასალა", items: [["/admin/content/categories", "სიტყვების სიები"], ["/admin/content/vocabulary", "ლექსიკონი"], ["/admin/content/grammar", "გრამატიკა"], ["/admin/content/listening", "მოსმენა"], ["/admin/content/reading", "საკითხავი"], ["/admin/content/films", "ფილმები"], ["/admin/content/writing", "წერა"], ["/admin/audio", "აუდიოფაილები"]] },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="ადმინ პანელი" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:block lg:space-y-6 lg:overflow-visible lg:p-4">
      {GROUPS.map((group) => (
        <div key={group.label} className="flex gap-1 lg:block">
          <p className="hidden px-3 pb-1 text-[13px] font-semibold text-muted lg:block">{group.label}</p>
          {group.items.map(([href, label]) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium whitespace-nowrap lg:min-h-10 ${active ? "bg-primary text-on-primary" : "hover:bg-sunken"}`}>
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
