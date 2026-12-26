import "server-only";
import { bankConfigured } from "./bog";
import { log } from "./log";
import { sweepPayments } from "./services/payments";

const FIRST_RUN_MS = 20_000;
const EVERY_MS = 15 * 60_000;

/** Runs inside the web server, so no separate paid job is needed. A host that sleeps catches up when it wakes. */
export function startPaymentTimer() {
  if (!bankConfigured()) return;
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    await sweepPayments().catch((error) => log.error("payment.sweep", error));
    running = false;
  };
  setTimeout(run, FIRST_RUN_MS).unref();
  setInterval(run, EVERY_MS).unref();
}
