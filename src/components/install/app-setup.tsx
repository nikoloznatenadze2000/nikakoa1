"use client";

import { useEffect } from "react";
import { listenForInstall } from "./install-store";

/** Runs on every page: keeps the browser's install offer and prepares the offline page. */
export function AppSetup() {
  useEffect(() => {
    // Development reloads modules, which a worker would only get in the way of.
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return listenForInstall();
  }, []);
  return null;
}
