"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Field, Notice, ProgressBar, Select } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { SHARED_GOALS } from "@/lib/friends";
import { useAction } from "@/lib/use-action";

export interface Friend {
  id: string;
  name: string;
  level: string;
  weeklyXp: number;
  mine: number;
  theirs: number;
  together: number;
}

export function FriendCard({ friend }: { friend: Friend }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const { busy, error, run } = useAction();
  const send = (method: "PATCH" | "DELETE", body?: unknown) =>
    void run(async () => {
      await api(`/api/friends/${friend.id}`, { method, body });
      router.refresh();
    });
  const left = Math.max(0, friend.weeklyXp - friend.together);

  return (
    <li className="card space-y-4 p-5">
      <div className="flex items-center justify-between gap-3"><h3 className="min-w-0 truncate text-lg font-bold">{friend.name}</h3><Badge>{friend.level}</Badge></div>
      <div>
        <div className="mb-2 flex justify-between gap-3"><span className="font-medium">ერთად ამ კვირაში</span><span className="shrink-0 tabular-nums">{friend.together} / {friend.weeklyXp} XP</span></div>
        <ProgressBar value={friend.together} max={friend.weeklyXp} label={`საერთო მიზანი: ${friend.name}`} tone={left === 0 ? "good" : "saffron"} />
        <p className="mt-2 text-[15px] text-muted">შენ {friend.mine} XP, {friend.name} {friend.theirs} XP. {left === 0 ? "მიზანი შეასრულეთ!" : `დარჩა ${left} XP.`}</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-44">
          <Field label="კვირის მიზანი">
            <Select value={friend.weeklyXp} disabled={busy} onChange={(e) => send("PATCH", { weeklyXp: Number(e.target.value) })}>
              {SHARED_GOALS.map((g) => <option key={g} value={g}>{g} XP</option>)}
            </Select>
          </Field>
        </div>
        {asking ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="danger" busy={busy} onClick={() => send("DELETE")}>დიახ, წაშალე</Button>
            <Button variant="ghost" onClick={() => setAsking(false)}>არა</Button>
          </div>
        ) : <Button variant="ghost" onClick={() => setAsking(true)}>წაშლა</Button>}
      </div>
      {error && <Notice tone="bad">{error.message}</Notice>}
    </li>
  );
}
