"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const EVERY_MS = 4_000;
const TRIES = 30;

/** Asks the server again until the bank has decided. */
export function WaitForBank() {
  const router = useRouter();
  useEffect(() => {
    let left = TRIES;
    const timer = setInterval(() => {
      if (left-- <= 0) clearInterval(timer);
      else router.refresh();
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [router]);
  return <span aria-hidden className="inline-block size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />;
}
