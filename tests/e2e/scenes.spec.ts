import { expect, test } from "@playwright/test";
import { register, removeE2eUsers, watchErrors } from "./support";

test.afterAll(removeE2eUsers);

test("a scene: a poor reply is explained, the others lead to an end", async ({ page }) => {
  const errors = watchErrors(page);
  await register(page);
  await page.goto("/speaking");
  await page.getByRole("link", { name: /საუბრის სცენები/ }).click();
  await page.getByRole("link", { name: /კაფეში/ }).click();
  await page.getByRole("button", { name: "საუბრის დაწყება" }).click();
  const replies = page.getByRole("group", { name: "პასუხები" });
  const say = (text: string) => replies.getByRole("button", { name: text }).click();

  const played = page.waitForResponse((r) => r.url().includes("/api/audio/") && r.ok());
  await page.getByRole("button", { name: /^მოუსმინე: Good morning!/ }).click();
  await played;
  await say("Give me coffee.");
  await expect(page.getByText(/უხეშად ჟღერს/)).toBeVisible();
  await expect(replies.getByRole("button", { name: "Give me coffee." })).toBeDisabled();
  await say("Could I see the menu, please?");
  await expect(page.getByText(/უხეშად ჟღერს/)).toHaveCount(0);
  await page.getByRole("button", { name: "თარგმანი" }).click();
  await expect(page.getByText(/დღეს ვაშლის ნამცხვარი ძალიან კარგია/)).toBeVisible();
  await say("I'll have the apple cake and a tea, please.");
  await say("Yes, please.");
  await say("For here, please.");
  await say("I'll pay when I leave, thanks.");
  await expect(page.getByRole("heading", { name: "საუბარი დასრულდა!" })).toBeVisible();
  await expect(page.getByText(/უადგილო პასუხი: 1\./)).toBeVisible();

  await page.getByRole("button", { name: "სცადე სხვა გზით" }).click();
  await say("I'd like a coffee, please.");
  await expect(page.getByText("With milk or without?")).toBeVisible();
  expect(errors).toEqual([]);
});
