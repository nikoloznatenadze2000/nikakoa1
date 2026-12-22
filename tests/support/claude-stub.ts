import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export interface StubRequest {
  model: string;
  system: string;
  messages: { role: string; content: unknown }[];
  output_config: { effort: string; format: { type: string; schema: { properties: Record<string, unknown> } } };
}

/** Speaks just enough of the Messages API to exercise our side of it: request shape, parsing and errors. */
export async function startClaudeStub(reply: (request: StubRequest) => { status?: number; body?: unknown; stop_reason?: string }) {
  const requests: StubRequest[] = [];
  const server: Server = createServer((req, res) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const request = JSON.parse(raw) as StubRequest;
      requests.push(request);
      const { status = 200, body, stop_reason = "end_turn" } = reply(request);
      res.writeHead(status, { "content-type": "application/json" });
      res.end(
        JSON.stringify(
          status === 200
            ? { id: "msg_test", type: "message", role: "assistant", model: request.model, content: [{ type: "text", text: JSON.stringify(body) }], stop_reason, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } }
            : { type: "error", error: { type: "api_error", message: "stub failure" } },
        ),
      );
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, requests, close: () => new Promise((resolve) => server.close(resolve)) };
}
