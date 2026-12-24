import { useSyncExternalStore } from "react";

/** Chromium only: the browser is ready to install the site. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** `prompt`: one tap installs. `ios`: only the share menu can. `none`: installed already, or not possible here. */
export type InstallWay = "prompt" | "ios" | "none";

let offer: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((update) => update());

const standalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
// iPadOS calls itself a Mac, but no Mac has a touch screen.
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

/** The browser makes its offer once, soon after loading, so this has to listen on every page. */
export function listenForInstall() {
  const onOffer = (event: Event) => {
    event.preventDefault();
    offer = event as InstallPromptEvent;
    notify();
  };
  const onInstalled = () => {
    offer = null;
    notify();
  };
  window.addEventListener("beforeinstallprompt", onOffer);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    window.removeEventListener("beforeinstallprompt", onOffer);
    window.removeEventListener("appinstalled", onInstalled);
  };
}

export async function install() {
  const current = offer;
  // An offer works only once.
  offer = null;
  await current?.prompt();
  notify();
}

const subscribe = (update: () => void) => {
  listeners.add(update);
  return () => void listeners.delete(update);
};
const read = (): InstallWay => (standalone() ? "none" : offer ? "prompt" : isIos() ? "ios" : "none");

export const useInstallWay = () => useSyncExternalStore<InstallWay>(subscribe, read, () => "none");
