import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Copies the seed recordings to the S3 bucket. Run it once before seeding a site with STORAGE_DRIVER=s3.
// Usage: npm run audio:upload

const PARALLEL = 16;

async function main() {
  const { S3_BUCKET, S3_REGION, S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, STORAGE_DIR } = process.env;
  if (!S3_BUCKET || !S3_REGION) throw new Error("S3_BUCKET and S3_REGION are required");
  const client = new S3Client({
    region: S3_REGION,
    endpoint: S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(S3_ENDPOINT),
    credentials: S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY ? { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY } : undefined,
  });
  const dir = path.resolve(STORAGE_DIR || "./storage/audio", "seed");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".mp3"));
  for (let i = 0; i < files.length; i += PARALLEL) {
    await Promise.all(files.slice(i, i + PARALLEL).map(async (file) => client.send(new PutObjectCommand({ Bucket: S3_BUCKET, Key: `seed/${file}`, Body: await readFile(path.join(dir, file)), ContentType: "audio/mpeg" }))));
  }
  console.log(`${files.length} recordings uploaded to ${S3_BUCKET}/seed`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
