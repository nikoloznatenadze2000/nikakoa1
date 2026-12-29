import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { pathToFileURL } from "node:url";

interface Order { id: string; external: string; amount: number; status: string; code: string | null; saved: boolean; parent: string | null; callback: string; returnTo: string; methods: string[] }

/** Behaves like the parts of the Bank of Georgia payment API that the site uses, as its documentation describes them. */
export async function startBankStub(port = 0) {
  const orders = new Map<string, Order>();
  const repeated = new Map<string, string>();
  const deletedCards: string[] = [];
  /** What the bank does with the next saved-card charges. */
  const behaviour = { renewal: "completed" as "completed" | "rejected" | "expired-card" | "lost-answer" };

  const receipt = (o: Order) => ({
    order_id: o.id, external_order_id: o.external, order_status: { key: o.status, value: "" }, reject_reason: o.status === "rejected" ? "unknown" : null,
    purchase_units: { request_amount: String(o.amount), transfer_amount: String(o.amount), refund_amount: "0.0", currency_code: "GEL" },
    payment_detail: o.code ? { transfer_method: { key: o.methods.at(-1), value: "" }, payer_identifier: "548888xxxxxx9893", code: o.code } : null,
  });
  /** Settles an order the way the learner's action on the bank's page would. */
  const settle = (id: string, status: "completed" | "rejected" | "refunded", code = status === "rejected" ? "107" : "100") => Object.assign(orders.get(id)!, { status, code });
  const notify = (id: string) => {
    const order = orders.get(id)!;
    return fetch(order.callback, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event: "order_payment", zoned_request_time: new Date().toISOString(), body: receipt(order) }) });
  };

  const server = createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", async () => {
      const url = new URL(req.url!, "http://bank");
      const json = (status: number, body?: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
      const base = `http://localhost:${(server.address() as AddressInfo).port}`;
      if (url.pathname === "/health") return json(200, {});
      if (url.pathname === "/token") {
        const ok = req.headers.authorization === `Basic ${Buffer.from("client:secret").toString("base64")}` && raw === "grant_type=client_credentials";
        return ok ? json(200, { access_token: "stub-token", token_type: "Bearer", expires_in: 1634719923245 }) : json(401);
      }
      if (url.pathname === "/pay") {
        const order = orders.get(url.searchParams.get("order_id")!)!;
        const result = url.searchParams.get("result") as "completed" | "rejected" | null;
        if (!result) { res.writeHead(200, { "content-type": "text/html" }); return res.end(`<h1>Bank</h1><a href="${req.url}&result=completed">Pay ${order.amount}</a> <a href="${req.url}&result=rejected">Decline</a>`); }
        settle(order.id, result);
        await notify(order.id);
        res.writeHead(302, { location: order.returnTo });
        return res.end();
      }
      if (req.headers.authorization !== "Bearer stub-token") return json(401);
      const key = req.headers["idempotency-key"] as string | undefined;
      const [, order] = url.pathname.match(/([0-9a-f-]{36})/) ?? [];
      if (req.method === "POST") {
        const body = JSON.parse(raw);
        const parent = order ? orders.get(order) : undefined;
        if (order && (!parent?.saved || parent.status !== "completed" || deletedCards.includes(order))) return json(404, { message: "card not found" });
        if (parent && behaviour.renewal === "expired-card") return json(400, { message: "Payment is declined: the card has expired" });
        let id = key && repeated.get(key);
        if (!id) {
          id = randomUUID();
          if (key) repeated.set(key, id);
          orders.set(id, {
            id, external: body.external_order_id, amount: parent?.amount ?? body.purchase_units.total_amount, status: parent ? (behaviour.renewal === "rejected" ? "rejected" : "completed") : "created",
            code: parent ? (behaviour.renewal === "rejected" ? "107" : "100") : null, saved: false, parent: parent?.id ?? null, callback: body.callback_url, returnTo: body.redirect_urls?.success ?? "", methods: body.payment_method ?? ["card"],
          });
        }
        if (parent && behaviour.renewal === "lost-answer") return req.socket.destroy();
        return json(200, { id, _links: { details: { href: `${base}/receipt/${id}` }, ...(!parent && { redirect: { href: `${base}/pay?order_id=${id}` } }) } });
      }
      const found = order && orders.get(order);
      if (!found) return json(404);
      if (req.method === "GET") return json(200, receipt(found));
      if (req.method === "PUT") { found.saved = true; return json(202); }
      deletedCards.push(found.id);
      return json(202);
    });
  });
  await new Promise<void>((resolve) => server.listen(port, resolve));
  return { url: `http://localhost:${(server.address() as AddressInfo).port}`, orders, deletedCards, behaviour, settle, notify, close: () => new Promise((resolve) => server.close(resolve)) };
}

// The browser tests run it as a separate program.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void startBankStub(Number(process.argv[2]));
