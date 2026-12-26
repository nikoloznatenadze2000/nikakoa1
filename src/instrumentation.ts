/** Next runs this once when the server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { startPaymentTimer } = await import("./server/payment-timer");
  startPaymentTimer();
}
