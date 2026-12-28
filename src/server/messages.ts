import "server-only";
import { CODE_MINUTES, isEmail } from "@/lib/contact";
import { env } from "./env";
import { unavailable } from "./errors";
import { log } from "./log";

const TIMEOUT_MS = 10_000;

export const emailEnabled = () => Boolean(env().BREVO_API_KEY && env().MAIL_FROM);
export const smsEnabled = () => Boolean(env().SENDER_GE_API_KEY);

const mail = (code: string) => ({
  subject: `${code} არის შენი LinguaPro-ს კოდი`,
  textContent: `შენი კოდია ${code}. ჩაწერე ის LinguaPro-ში ${CODE_MINUTES} წუთის განმავლობაში.\n\nთუ კოდი შენ არ მოგითხოვია, ეს წერილი უგულებელყავი.`,
  htmlContent: `<!doctype html><html lang="ka"><body style="margin:0;padding:32px 16px;font-family:Arial,sans-serif;color:#1d1b2e;background:#f5f4fa"><div style="max-width:440px;margin:0 auto;padding:32px;border-radius:12px;background:#ffffff"><p style="margin:0;font-size:18px;font-weight:bold">LinguaPro</p><p style="margin:24px 0 8px;font-size:16px">შენი კოდია:</p><p style="margin:0;font-size:34px;font-weight:bold;letter-spacing:6px">${code}</p><p style="margin:24px 0 0;font-size:15px;line-height:1.5">ჩაწერე ის LinguaPro-ში ${CODE_MINUTES} წუთის განმავლობაში. თუ კოდი შენ არ მოგითხოვია, ეს წერილი უგულებელყავი.</p></div></body></html>`,
});

function request(contact: string, code: string): [url: string, init: RequestInit] {
  const { BREVO_API_KEY, BREVO_API_URL, MAIL_FROM, SENDER_GE_API_KEY, SENDER_GE_API_URL } = env();
  if (isEmail(contact)) {
    return [BREVO_API_URL, {
      headers: { "api-key": BREVO_API_KEY!, "content-type": "application/json" },
      body: JSON.stringify({ sender: { email: MAIL_FROM, name: "LinguaPro" }, to: [{ email: contact }], ...mail(code) }),
    }];
  }
  // 2 marks an informational message, not an advert. Latin letters keep it to one paid part.
  return [SENDER_GE_API_URL, { body: new URLSearchParams({ apikey: SENDER_GE_API_KEY!, smsno: "2", destination: contact.replace("+995", ""), content: `LinguaPro: ${code}` }) }];
}

/** Sends a code by email or text message, or throws an AppError the learner can read. */
export async function sendCode(contact: string, code: string) {
  const channel = isEmail(contact) ? "email" : "sms";
  try {
    const [url, init] = request(contact, code);
    // Render's free plan blocks the mail ports, so both services are called over HTTPS.
    const response = await fetch(url, { ...init, method: "POST", signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`${response.status} ${(await response.text()).slice(0, 300)}`);
    log.info("code.sent", { channel });
  } catch (error) {
    log.error("code.failed", error, { channel });
    throw unavailable(channel === "email" ? "წერილი ვერ გაიგზავნა. შეამოწმე მისამართი და სცადე თავიდან." : "SMS ვერ გაიგზავნა. შეამოწმე ნომერი და სცადე თავიდან.");
  }
}
