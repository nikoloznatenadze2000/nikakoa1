import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { StorageKind } from "@/generated/prisma/enums";
import { env } from "../env";

export interface AudioBody {
  stream: ReadableStream;
  size: number;
}

export interface ByteRange {
  start: number;
  end: number;
}

interface AudioStorage {
  put(key: string, bytes: Uint8Array, mimeType: string): Promise<void>;
  read(key: string, range?: ByteRange): Promise<AudioBody>;
  remove(key: string): Promise<void>;
}

function localPath(key: string) {
  const root = path.resolve(/*turbopackIgnore: true*/ env().STORAGE_DIR);
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Storage key escapes the storage directory");
  return full;
}

const local: AudioStorage = {
  async put(key, bytes) {
    const file = localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  },
  async read(key, range) {
    const file = localPath(key);
    const { size } = await stat(file);
    return { stream: Readable.toWeb(createReadStream(file, range)) as ReadableStream, size };
  },
  async remove(key) {
    await rm(localPath(key), { force: true });
  },
};

let s3Client: S3Client | undefined;
function s3() {
  const e = env();
  if (!e.S3_BUCKET || !e.S3_REGION) throw new Error("S3_BUCKET and S3_REGION are required when STORAGE_DRIVER=s3");
  s3Client ??= new S3Client({
    region: e.S3_REGION,
    endpoint: e.S3_ENDPOINT,
    forcePathStyle: Boolean(e.S3_ENDPOINT),
    // Without explicit keys the SDK uses the machine's own role.
    credentials: e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY ? { accessKeyId: e.S3_ACCESS_KEY_ID, secretAccessKey: e.S3_SECRET_ACCESS_KEY } : undefined,
  });
  return { client: s3Client, Bucket: e.S3_BUCKET };
}

const remote: AudioStorage = {
  async put(Key, Body, ContentType) {
    const { client, Bucket } = s3();
    await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
  },
  async read(Key, range) {
    const { client, Bucket } = s3();
    const out = await client.send(new GetObjectCommand({ Bucket, Key, Range: range ? `bytes=${range.start}-${range.end}` : undefined }));
    const total = Number(out.ContentRange?.split("/")[1] ?? out.ContentLength ?? 0);
    return { stream: out.Body!.transformToWebStream(), size: total };
  },
  async remove(Key) {
    const { client, Bucket } = s3();
    await client.send(new DeleteObjectCommand({ Bucket, Key }));
  },
};

export const storageFor = (kind: StorageKind) => (kind === "S3" ? remote : local);
export const defaultStorage = (): StorageKind => (env().STORAGE_DRIVER === "s3" ? "S3" : "LOCAL");
