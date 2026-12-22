import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, it } from "vitest";
import { env } from "@/server/env";
import { storageFor } from "@/server/services/storage";

/** A minimal stand-in for an S3 bucket: put, ranged get, delete. */
const objects = new Map<string, Buffer>();
let server: Server;

beforeAll(async () => {
  server = createServer(async (req, res) => {
    const key = new URL(req.url!, "http://s3").pathname;
    if (req.method === "PUT") {
      const parts: Buffer[] = [];
      for await (const part of req) parts.push(part as Buffer);
      objects.set(key, Buffer.concat(parts));
      return res.end();
    }
    const body = objects.get(key);
    if (req.method === "DELETE") return res.writeHead(objects.delete(key) ? 204 : 404).end();
    if (!body) return res.writeHead(404).end();
    const range = req.headers.range?.match(/bytes=(\d+)-(\d+)/);
    if (!range) return res.writeHead(200, { "content-length": body.length }).end(body);
    const [start, end] = [Number(range[1]), Number(range[2])];
    return res.writeHead(206, { "content-range": `bytes ${start}-${end}/${body.length}`, "content-length": end - start + 1 }).end(body.subarray(start, end + 1));
  });
  await new Promise<void>((done) => server.listen(0, done));
  Object.assign(env(), { S3_BUCKET: "bucket", S3_REGION: "eu-central-1", S3_ENDPOINT: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, S3_ACCESS_KEY_ID: "id", S3_SECRET_ACCESS_KEY: "secret" });
});
afterAll(() => server.close());

const read = async (stream: ReadableStream) => Buffer.from(await new Response(stream).arrayBuffer()).toString();

it.each(["LOCAL", "S3"] as const)("%s storage writes, reads a range and removes", async (kind) => {
  const storage = storageFor(kind);
  const key = `uploads/test-${process.pid}.mp3`;
  await storage.put(key, Buffer.from("0123456789"), "audio/mpeg");
  const whole = await storage.read(key);
  expect([whole.size, await read(whole.stream)]).toEqual([10, "0123456789"]);
  const part = await storage.read(key, { start: 2, end: 4 });
  expect([part.size, await read(part.stream)]).toEqual([10, "234"]);
  await storage.remove(key);
  await expect(storage.read(key).then((b) => read(b.stream))).rejects.toThrow();
});

it("refuses a key that leaves the storage directory", async () => {
  await expect(storageFor("LOCAL").read("../../package.json")).rejects.toThrow("escapes");
});
