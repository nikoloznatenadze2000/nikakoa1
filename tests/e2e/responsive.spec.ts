import { expect, test } from "@playwright/test";
import { registerAdmin, removeE2eUsers, watchErrors } from "./support";

const PAGES = ["/dashboard", "/learn", "/practice", "/reminder", "/league", "/friends", "/films", "/vocabulary", "/vocabulary/review", "/listening", "/speaking", "/speaking/repeat", "/speaking/sounds", "/speaking/scenes", "/speaking/scenes/cafe", "/speaking/sounds/weak-vowel", "/grammar", "/grammar/present-simple", "/grammar/georgian-mistakes", "/reading", "/reading-rules", "/reading-rules/silent-final-e", "/reading-rules/numbers-dates-time", "/writing", "/tests", "/exam", "/exam/1/1", "/exam/1/2", "/exam/1/4", "/exam/1/5", "/exam/1/6", "/exam/1/7", "/exam/1/mock", "/exam/essay", "/exam/calendar", "/exam/essay/tourism", "/progress", "/progress/week", "/settings", "/privacy", "/delete-account", "/placement", "/admin", "/admin/users", "/admin/audio", "/admin/content/units", "/admin/content/films", "/admin/content/films/new", "/admin/content/vocabulary", "/admin/content/lessons/new"];

test.afterAll(removeE2eUsers);

test("no page scrolls sideways or throws", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await registerAdmin(page);
  for (const path of PAGES) {
    expect((await page.goto(path))!.status(), path).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
    expect(await overflow(page), path).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

const overflow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
