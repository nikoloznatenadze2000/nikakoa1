import { AudioLines, BookOpen, ChartNoAxesColumn, ClipboardCheck, House, Languages, Map, Mic, PenLine, Settings, SpellCheck, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "მთავარი", icon: House },
  { href: "/learn", label: "სასწავლო გზა", icon: Map },
  { href: "/vocabulary", label: "ლექსიკა", icon: Languages },
  { href: "/listening", label: "მოსმენა", icon: AudioLines },
  { href: "/speaking", label: "საუბარი", icon: Mic },
  { href: "/grammar", label: "გრამატიკა", icon: SpellCheck },
  { href: "/reading", label: "კითხვა", icon: BookOpen },
  { href: "/writing", label: "წერა", icon: PenLine },
  { href: "/tests", label: "ტესტები", icon: ClipboardCheck },
  { href: "/progress", label: "ჩემი პროგრესი", icon: ChartNoAxesColumn },
  { href: "/settings", label: "პროფილი", icon: Settings },
];

/** The four sections that get a permanent place on small screens. */
export const MOBILE_NAV = ["/dashboard", "/learn", "/vocabulary", "/speaking"];
