import { expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

// A made-up microphone that beeps, so that recording works without a person.
test.use({ permissions: ["microphone"], launchOptions: { executablePath: process.env.CHROME_PATH, args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });
test.afterAll(removeE2eUsers);

test("listen and repeat: record a sentence, compare it, go on to the next", async ({ page }) => {
  const errors = watchErrors(page);
  const sent: string[] = [];
  await register(page);
  await page.goto("/speaking");
  await page.getByRole("link", { name: /მოუსმინე და გაიმეორე/ }).click();
  await expect(page.getByText("1 / 8", { exact: true })).toBeVisible();
  page.on("request", (r) => r.method() !== "GET" && sent.push(r.url()));

  await page.getByRole("button", { name: "ჩაწერე შენი ხმა" }).click();
  await expect(page.getByText(/ვიწერ…/)).toBeVisible();
  await page.waitForTimeout(2500);
  await page.getByRole("button", { name: "დაასრულე" }).click();
  await expect(page.getByText(/\d\.\d წმ/)).toHaveCount(2);
  await expect(page.getByRole("status").filter({ hasText: /ტემპი|ნიმუშზე/ })).toBeVisible();
  await page.getByRole("button", { name: "მოუსმინე ორივეს" }).click();
  // The recording is compared in the browser and never uploaded.
  expect(sent).toEqual([]);

  await page.getByRole("button", { name: "შემდეგი" }).click();
  await expect(page.getByText("2 / 8", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "ჩაწერე შენი ხმა" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("listen and repeat: a refused microphone is explained", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("no", "NotAllowedError"));
  });
  await register(page);
  await page.goto("/speaking/repeat");
  await page.getByRole("button", { name: "ჩაწერე შენი ხმა" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
});
