"use client";

import { useCallback, useState } from "react";
import { ApiError } from "./api";

/** Tracks one async action: busy flag, message to show, and per-field messages. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const run = useCallback(async <T,>(work: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true);
    setError(null);
    try {
      return await work();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("UNKNOWN", "რაღაც შეფერხდა. სცადე თავიდან."));
      return undefined;
    } finally {
      setBusy(false);
    }
  }, []);

  return { busy, error, run, clear: () => setError(null) };
}
