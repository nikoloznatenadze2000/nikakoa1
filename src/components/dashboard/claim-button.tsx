"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";

export function ClaimButton({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  async function claim() {
    try {
      const { xp } = await api<{ xp: number }>(`/api/challenges/${id}/claim`);
      toast(`ჯილდო აღებულია: +${xp} XP`, "badge");
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "bad");
    }
  }
  return <Button size="sm" variant="saffron" onClick={claim}>აიღე ჯილდო</Button>;
}
