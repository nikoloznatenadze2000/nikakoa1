"use client";

import { Heart } from "lucide-react";
import { waitText } from "@/lib/hearts";
import { useNow } from "@/lib/use-now";

/** Null hearts mean they never run out. */
export function HeartsBadge({ hearts }: { hearts: { count: number; nextAt: string | null } | null }) {
  const now = useNow();
  const hint = !hearts ? "გულები არ იკლებს" : hearts.nextAt && now ? `შემდეგი გული ${waitText(hearts.nextAt, now)}` : "გულები";
  return (
    <span className="inline-flex items-center gap-1.5" title={hint}>
      <Heart className="size-5 fill-current text-bad" aria-hidden />
      {hearts ? hearts.count : <span aria-hidden>∞</span>}
      <span className="sr-only">{hearts ? "გული" : "უსასრულო გულები"}</span>
    </span>
  );
}
