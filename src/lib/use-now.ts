import { useSyncExternalStore } from "react";

const TICK = 30_000;
const tick = () => Math.floor(Date.now() / TICK) * TICK;
const subscribe = (update: () => void) => {
  const id = setInterval(update, TICK);
  return () => clearInterval(id);
};

/** The current time, refreshed twice a minute. Null while the server renders, so that both sides agree. */
export const useNow = () => useSyncExternalStore(subscribe, tick, () => null);
