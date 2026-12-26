import "server-only";
import { z } from "zod";
import { env } from "./env";

// Bank of Georgia online payments: https://api.bog.ge/docs/en/payments/introduction
// The learner pays on the bank's own page, so card details never reach this site.

export const bankConfigured = () => Boolean(env().BOG_CLIENT_ID && env().BOG_SECRET_KEY);

/** The bank's answer was not a success. `refused` means it understood the request and said no. */
export class BankError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "BankError";
  }
  get refused() {
    return [400, 404, 409, 422].includes(this.status);
  }
}

const TIMEOUT_MS = 15_000;
let token: { value: string; until: number } | null = null;

async function accessToken(): Promise<string> {
  if (token && token.until > Date.now()) return token.value;
  const { BOG_AUTH_URL, BOG_CLIENT_ID, BOG_SECRET_KEY } = env();
  const response = await fetch(BOG_AUTH_URL, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${BOG_CLIENT_ID}:${BOG_SECRET_KEY}`).toString("base64")}`, "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new BankError(401, `token request answered ${response.status}`);
  const { access_token, expires_in } = z.object({ access_token: z.string(), expires_in: z.number() }).parse(await response.json());
  // The documented expires_in is not reliably in seconds, so a token is never kept for long.
  token = { value: access_token, until: Date.now() + (Math.min(expires_in, 300) - 30) * 1000 };
  return access_token;
}

async function call(method: string, path: string, options: { body?: unknown; key?: string } = {}): Promise<unknown> {
  const response = await fetch(env().BOG_API_URL + path, {
    method,
    headers: {
      authorization: `Bearer ${await accessToken()}`,
      "accept-language": "ka",
      ...(options.body !== undefined && { "content-type": "application/json" }),
      // The bank answers a repeated key with the first result instead of charging twice.
      ...(options.key && { "idempotency-key": options.key }),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const text = await response.text();
  if (!response.ok) {
    if (response.status === 401) token = null;
    throw new BankError(response.status, `${method} ${path} answered ${response.status}: ${text.slice(0, 300)}`);
  }
  return text ? JSON.parse(text) : null;
}

const orderSchema = z.object({ id: z.string(), _links: z.object({ redirect: z.object({ href: z.url() }) }) });

/** Opens an order for one month and asks the bank to keep the card for later months. */
export async function createOrder(input: { id: string; tetri: number; description: string; callbackUrl: string; returnUrl: string }) {
  const price = input.tetri / 100;
  const order = orderSchema.parse(
    await call("POST", "/ecommerce/orders", {
      key: input.id,
      body: {
        application_type: "web",
        callback_url: input.callbackUrl,
        external_order_id: input.id,
        capture: "automatic",
        ttl: ORDER_MINUTES,
        payment_method: env().BOG_PAYMENT_METHODS,
        purchase_units: { currency: "GEL", total_amount: price, basket: [{ product_id: "premium-month", description: input.description, quantity: 1, unit_price: price }] },
        redirect_urls: { success: input.returnUrl, fail: input.returnUrl },
      },
    }),
  );
  // Must happen before the learner is sent to the bank; the card is kept only if the payment succeeds.
  await call("PUT", `/orders/${encodeURIComponent(order.id)}/subscriptions`);
  return { orderId: order.id, redirectUrl: order._links.redirect.href };
}

/** How long the learner has on the bank's page. */
export const ORDER_MINUTES = 15;

/** Charges the card saved by `parentOrderId` the same sum again, without the learner. */
export async function chargeSavedCard(input: { id: string; parentOrderId: string; callbackUrl: string }) {
  const answer = await call("POST", `/ecommerce/orders/${encodeURIComponent(input.parentOrderId)}/subscribe`, { key: input.id, body: { callback_url: input.callbackUrl, external_order_id: input.id } });
  return z.object({ id: z.string() }).parse(answer).id;
}

export async function deleteSavedCard(orderId: string) {
  try {
    await call("DELETE", `/charges/card/${encodeURIComponent(orderId)}`);
  } catch (error) {
    if (!(error instanceof BankError && error.status === 404)) throw error;
  }
}

const receiptSchema = z.object({
  order_id: z.string(),
  external_order_id: z.string().nullish(),
  order_status: z.object({ key: z.string() }),
  reject_reason: z.string().nullish(),
  purchase_units: z.object({ request_amount: z.coerce.number(), currency_code: z.string() }),
  payment_detail: z.object({ transfer_method: z.object({ key: z.string() }).nullish(), payer_identifier: z.string().nullish(), code: z.coerce.string().nullish() }).nullish(),
});
export type Receipt = z.infer<typeof receiptSchema>;

/** The bank's own record of an order. This, not the callback, decides whether money arrived. */
export const getReceipt = async (orderId: string): Promise<Receipt> => receiptSchema.parse(await call("GET", `/receipt/${encodeURIComponent(orderId)}`));
