import { expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a reminder goes to the learner's calendar with the chosen time and days", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "შეხსენება" }).click();
  await page.getByLabel("დრო").fill("08:30");
  await page.getByRole("button", { name: "შაბ" }).click();
  await page.getByRole("button", { name: "კვი" }).click();
  const google = new URL((await page.getByRole("link", { name: "Google Calendar" }).getAttribute("href"))!);
  expect(google.searchParams.get("dates")).toMatch(/^\d{8}T083000\/\d{8}T084500$/);
  expect(google.searchParams.get("recur")).toBe("RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");

  const file = page.getByRole("link", { name: /iPhone/ });
  const response = await page.request.get((await file.getAttribute("href"))!);
  expect(response.headers()["content-type"]).toContain("text/calendar");
  expect(await response.text()).toContain("RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");
  const download = page.waitForEvent("download");
  await file.click();
  expect((await download).suggestedFilename()).toBe("linguapro.ics");
  expect((await page.request.get("/api/reminder?time=25:00&days=MO")).status()).toBe(400);

  for (const day of ["ორშ", "სამ", "ოთხ", "ხუთ", "პარ"]) await page.getByRole("button", { name: day }).click();
  await expect(page.getByText("აირჩიე დრო და ერთი დღე მაინც.")).toBeVisible();
  expect(errors).toEqual([]);
});
