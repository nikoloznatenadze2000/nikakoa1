import { execFileSync } from "node:child_process";

/** Brings the test database up to date once per run. Seeding only adds what is missing. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test";
  if (!/_test(\?|$)/.test(url)) throw new Error("TEST_DATABASE_URL must point to a database whose name ends in _test");
  const env = { ...process.env, DATABASE_URL: url, STORAGE_DRIVER: "local", STORAGE_DIR: "./storage/audio" };
  execFileSync("npx", ["prisma", "migrate", "deploy"], { env, stdio: "pipe" });
  execFileSync("npx", ["tsx", "prisma/seed.ts"], { env, stdio: "pipe" });
}
