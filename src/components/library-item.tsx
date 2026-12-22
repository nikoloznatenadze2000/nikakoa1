import { Check, Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui";

/** One row in the grammar, listening, reading and writing libraries. */
export function LibraryItem({ href, title, subtitle, badges, score, locked }: { href: string; title: string; subtitle: ReactNode; badges: string[]; score?: number | null; locked?: boolean }) {
  return (
    <Link href={href} className="card flex h-full items-start gap-4 p-4 transition-colors hover:border-primary">
      <div className="min-w-0 flex-1">
        <h2 className="text-[17px] leading-snug font-bold">{title}</h2>
        <p className="mt-1 text-[15px] text-muted">{subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {badges.map((b) => <Badge key={b}>{b}</Badge>)}
          {locked && <Badge tone="saffron"><Lock className="size-3.5" aria-hidden />პრემიუმი</Badge>}
        </div>
      </div>
      {score != null && <Badge tone="good"><Check className="size-4" aria-hidden />{score}%</Badge>}
    </Link>
  );
}
