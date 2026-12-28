import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

interface Message { path: string; key: string; to: string; text: string }

/** Stands in for the email and SMS services: checks the shape of our requests and keeps what would have been sent. */
export async function startMessageStub() {
  const sent: Message[] = [];
  let status = 201;
  const server = createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      if (req.url === "/mail") {
        const body = JSON.parse(raw) as { sender: { email: string }; to: { email: string }[]; subject: string; textContent: string; htmlContent: string };
        sent.push({ path: "/mail", key: String(req.headers["api-key"]), to: body.to[0]!.email, text: body.textContent });
      } else {
        const body = new URLSearchParams(raw);
        sent.push({ path: "/sms", key: body.get("apikey")!, to: body.get("destination")!, text: body.get("content")! });
      }
      res.writeHead(status, { "content-type": "application/json" }).end("{}");
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    sent,
    env: { BREVO_API_KEY: "mail-key", MAIL_FROM: "site@test.local", BREVO_API_URL: `${url}/mail`, SENDER_GE_API_KEY: "sms-key", SENDER_GE_API_URL: `${url}/sms` },
    /** The code in the newest message to this address or number. */
    codeFor: (to: string) => /\d{6}/.exec(sent.findLast((m) => m.to === to)?.text ?? "")?.[0] ?? "",
    answerWith: (next: number) => void (status = next),
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
