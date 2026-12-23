// Runs before the site starts in a container. It brings the database up to date and is quick
// when there is nothing to do, because small hosts stop and start the site many times a day.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

const { DATABASE_URL, ADMIN_EMAIL } = process.env;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set. Create a PostgreSQL database and set its address.");
  process.exit(1);
}

function npx(...args) {
  const { status } = spawnSync("npx", args, { stdio: ["ignore", "inherit", "inherit"] });
  if (status !== 0) process.exit(status ?? 1);
}

/** Changes whenever the course material or the way it is stored changes. */
function contentHash() {
  const hash = createHash("sha256").update(readFileSync("prisma/seed.ts"));
  const files = readdirSync("content", { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  for (const file of files.map((f) => path.join(f.parentPath, f.name)).sort()) hash.update(readFileSync(file));
  return hash.digest("hex");
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
const has = async (sql, values) => (await db.query(sql, values)).rows.length > 0;

const wanted = readdirSync("prisma/migrations", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const tracked = await has(`SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = '_prisma_migrations'`);
const applied = tracked ? (await db.query(`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`)).rows.map((r) => r.migration_name) : [];
if (wanted.some((name) => !applied.includes(name))) npx("prisma", "migrate", "deploy");

const hash = contentHash();
if (!(await has(`SELECT 1 FROM "SeedRun" WHERE hash = $1`, [hash]))) {
  npx("tsx", "prisma/seed.ts");
  await db.query(`INSERT INTO "SeedRun" (hash) VALUES ($1) ON CONFLICT DO NOTHING`, [hash]);
}

if (ADMIN_EMAIL && !(await has(`SELECT 1 FROM "User" WHERE email = $1 AND role = 'ADMIN'`, [ADMIN_EMAIL.trim().toLowerCase()]))) npx("tsx", "scripts/create-admin.ts");
await db.end();
