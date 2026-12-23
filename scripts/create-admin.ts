import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/server/auth/password";
import { PrismaClient } from "../src/generated/prisma/client";

// Usage: npm run admin:create -- you@example.com
// The password is read from ADMIN_PASSWORD or typed in; it is never passed as an argument.
// Without an address it uses ADMIN_EMAIL, which lets a host create the account while it builds.

async function main() {
  const email = (process.argv[2] ?? process.env.ADMIN_EMAIL)?.trim().toLowerCase();
  if (!email && !process.stdin.isTTY) {
    console.log("ADMIN_EMAIL is not set, so no administrator was created.");
    return;
  }
  if (!email?.includes("@")) throw new Error("Usage: npm run admin:create -- you@example.com");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      await db.user.update({ where: { email }, data: { role: "ADMIN", isActive: true } });
      console.log(`${email} is now an administrator. The password did not change.`);
      return;
    }
    let password = process.env.ADMIN_PASSWORD;
    if (!password && !process.stdin.isTTY) {
      console.log(`There is no account for ${email} yet. Register it on the site or set ADMIN_PASSWORD, then run this again.`);
      return;
    }
    if (!password) {
      const prompt = createInterface({ input: process.stdin, output: process.stdout });
      password = await prompt.question("Password (at least 8 characters, shown while typing): ");
      prompt.close();
    }
    if (password.length < 8) throw new Error("The password needs at least 8 characters");
    await db.user.create({
      data: { email, role: "ADMIN", passwordHash: await hashPassword(password), profile: { create: { displayName: "Admin" } }, subscription: { create: { tier: "PREMIUM", provider: "manual" } } },
    });
    console.log(`Administrator ${email} created.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
