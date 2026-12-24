import { AudioLines, BookOpen, ChartNoAxesColumn, Clapperboard, ClipboardCheck, Dumbbell, GraduationCap, Languages, Map, Mic, PenLine, Speech, SpellCheck, Target, Trophy, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Pages that belong under this item although their address differs. */
  covers?: string[];
}

/** Everything a learner can practise outside the path. */
export const PRACTICE: (NavItem & { about: string })[] = [
  { href: "/films", label: "ფილმები", about: "მოკლე სცენები ქართული სუბტიტრებით", icon: Clapperboard },
  { href: "/reading-rules", label: "კითხვის წესები", about: "რომელი ასო როდის როგორ იკითხება, ხმით", icon: Speech },
  { href: "/reading", label: "კითხვა", about: "შეეხე სიტყვას და ნახე თარგმანი", icon: BookOpen },
  { href: "/vocabulary", label: "ლექსიკა", about: "ახალი სიტყვები და გამეორება", icon: Languages },
  { href: "/listening", label: "მოსმენა", about: "დიალოგები და ამბები", icon: AudioLines },
  { href: "/speaking", label: "საუბარი", about: "გაიმეორე წინადადებები და ილაპარაკე", icon: Mic },
  { href: "/grammar", label: "გრამატიკა", about: "წესები ქართული ახსნით", icon: SpellCheck },
  { href: "/writing", label: "წერა", about: "დაწერე და მიიღე შეფასება", icon: PenLine },
  { href: "/exam", label: "ეროვნული გამოცდა", about: "შვიდივე დავალება, 70 ქულა", icon: GraduationCap },
  { href: "/tests", label: "ტესტები", about: "დღის ქვიზი და გამოცდები", icon: ClipboardCheck },
];

export const NAV: NavItem[] = [
  { href: "/learn", label: "სწავლა", icon: Map },
  { href: "/practice", label: "ვარჯიში", icon: Dumbbell, covers: PRACTICE.map((p) => p.href) },
  { href: "/league", label: "რეიტინგი", icon: Trophy, covers: ["/friends"] },
  { href: "/dashboard", label: "მიზნები", icon: Target, covers: ["/reminder"] },
  { href: "/settings", label: "პროფილი", icon: UserRound },
];

export const PROGRESS: NavItem = { href: "/progress", label: "ჩემი პროგრესი", icon: ChartNoAxesColumn };

export const isActive = (item: NavItem, pathname: string) => [item.href, ...(item.covers ?? [])].some((href) => pathname === href || pathname.startsWith(`${href}/`));
