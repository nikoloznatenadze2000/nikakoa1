import { spawn, type ChildProcess } from "node:child_process";
import { randomInt } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { startMessageStub } from "../support/message-stub";
import { newEmail, PASSWORD, query, removeE2eUsers, watchErrors } from "./support";

// A copy of the site that can send codes, to a stand-in for the email and SMS services.
const PORT = Number(process.env.E2E_PORT ?? 3100) + 2;
test.use({ baseURL: `http://localhost:${PORT}` });

const phone = `5${randomInt(1e7, 1e8)}`;
let stub: Awaited<ReturnType<typeof startMessageStub>>;
let site: ChildProcess;

test.beforeAll(async () => {
  stub = await startMessageStub();
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://linguapro:linguapro@localhost:5432/linguapro_test";
  site = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { stdio: "ignore", env: { ...process.env, ...stub.env, DATABASE_URL: url, APP_URL: `http://localhost:${PORT}`, STORAGE_DRIVER: "local", STORAGE_DIR: "./storage/audio" } });
  await expect.poll(() => fetch(`http://localhost:${PORT}/api/health`).then((r) => r.status, () => 0), { timeout: 20_000 }).toBe(200);
});
test.afterAll(async () => {
  site?.kill();
  await stub?.close();
  await query(`DELETE FROM "User" WHERE phone = $1`, [`+995${phone}`]);
  await removeE2eUsers();
});

async function fillRegistration(page: Page) {
  await query(`DELETE FROM "RateLimit" WHERE key LIKE 'POST:/api/auth/register:%'`);
  await page.goto("/register");
  await page.getByLabel("სახელი").fill("ელენე");
  await page.getByLabel("პაროლი").fill(PASSWORD);
  await page.getByLabel("შენი დონე").selectOption("A1");
}
const create = (page: Page) => page.getByRole("button", { name: "ანგარიშის შექმნა" }).click();
const confirm = async (page: Page, code: string) => {
  await page.getByLabel("კოდი").fill(code);
  await page.getByRole("button", { name: "დადასტურება" }).click();
};

test("registering by email asks for the code from the letter", async ({ page }) => {
  const errors = watchErrors(page);
  const email = newEmail();
  await fillRegistration(page);
  await page.getByLabel("ელფოსტა", { exact: true }).fill("typo@e2e.local");
  await create(page);
  await expect(page.getByRole("heading", { name: "დაადასტურე ელფოსტა" })).toBeVisible();
  await expect(page.getByRole("button", { name: /ახალი კოდი \d+ წამში/ })).toBeDisabled();

  await page.getByRole("button", { name: "სხვა ელფოსტა" }).click();
  await expect(page.getByLabel("სახელი")).toHaveValue("ელენე");
  await page.getByLabel("ელფოსტა", { exact: true }).fill(email);
  await create(page);
  await expect(page.getByText(email)).toBeVisible();
  const code = stub.codeFor(email);
  await confirm(page, code === "000000" ? "000001" : "000000");
  await expect(page.getByRole("alert").filter({ hasText: "კოდი არასწორია" })).toBeVisible();
  await confirm(page, `${code.slice(0, 3)} ${code.slice(3)}`);
  await page.waitForURL("**/learn");
  expect(errors).toEqual([]);
});

test("registering by phone, then signing in with the number and adding an email", async ({ page }) => {
  const errors = watchErrors(page);
  await fillRegistration(page);
  await page.getByText("ნომრით", { exact: true }).click();
  await page.getByLabel("ტელეფონის ნომერი").fill("12345");
  await create(page);
  await expect(page.getByText(/შეიყვანე ქართული მობილურის ნომერი/)).toBeVisible();
  await page.getByLabel("ტელეფონის ნომერი").fill(phone);
  await create(page);
  await expect(page.getByRole("heading", { name: "დაადასტურე ნომერი" })).toBeVisible();
  await confirm(page, stub.codeFor(phone));
  await page.waitForURL("**/learn");

  await page.getByRole("button", { name: "გასვლა" }).click();
  await page.waitForURL("**/login");
  await page.getByLabel("ელფოსტა ან ტელეფონის ნომერი").fill(`+995 ${phone}`);
  await page.getByLabel("პაროლი").fill(PASSWORD);
  await page.getByRole("button", { name: "შესვლა" }).click();
  await page.waitForURL("**/learn");

  await page.goto("/settings");
  const email = newEmail();
  await page.getByLabel("ელფოსტა").fill(email);
  await page.getByRole("button", { name: "კოდის გაგზავნა" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await confirm(page, stub.codeFor(email));
  await expect(page.getByText("დადასტურებულია", { exact: true })).toHaveCount(2);
  expect(errors).toEqual([]);
});

test("a forgotten password is replaced with a code from the letter", async ({ page }) => {
  const errors = watchErrors(page);
  const email = newEmail();
  await fillRegistration(page);
  await page.getByLabel("ელფოსტა", { exact: true }).fill(email);
  await create(page);
  await expect(page.getByText(email)).toBeVisible();
  await confirm(page, stub.codeFor(email));
  await page.waitForURL("**/learn");
  await page.getByRole("button", { name: "გასვლა" }).click();
  await page.waitForURL("**/login");

  await page.getByRole("link", { name: "დაგავიწყდა პაროლი?" }).click();
  await expect(page.getByRole("heading", { name: "პაროლის აღდგენა" })).toBeVisible();
  const login = page.getByLabel("ელფოსტა ან ტელეფონის ნომერი");
  await login.fill(`no-${email}`);
  await page.getByRole("button", { name: "კოდის გაგზავნა" }).click();
  await expect(page.getByText("ამ ელფოსტით ანგარიში ვერ მოიძებნა")).toBeVisible();
  await login.fill(email);
  await page.getByRole("button", { name: "კოდის გაგზავნა" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await page.getByLabel("კოდი").fill(stub.codeFor(email));
  await page.getByLabel("ახალი პაროლი").fill("a-new-password-2");
  await page.getByRole("button", { name: "პაროლის შეცვლა" }).click();
  await page.waitForURL("**/learn");
  expect(errors).toEqual([]);
});

test("without a service there is no way in to the reset page", async ({ page }) => {
  await page.goto(`http://localhost:${PORT - 2}/reset`);
  await page.waitForURL("**/login");
  await expect(page.getByRole("link", { name: "დაგავიწყდა პაროლი?" })).toHaveCount(0);
});
