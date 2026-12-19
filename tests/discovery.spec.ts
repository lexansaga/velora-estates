import { test, expect } from "@playwright/test";
test("browse properties below hero and meet advisors", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Beyond the ordinary.");
  const rail = page.locator("#properties");
  await expect(rail).toBeVisible({ timeout: 1800 });
  await rail.scrollIntoViewIfNeeded();
  await expect(rail).toHaveCSS("opacity", "1");
  const next = rail.getByLabel("Next property");
  const lead = rail.locator("h3").first();
  await next.click();
  await expect(lead).toHaveText("Haus Firn");
  await expect(next).toBeFocused();
  await expect(rail.getByRole("status")).toHaveText("Haus Firn, 2 of 3");
  await next.press("ArrowRight");
  await expect(lead).toHaveText("Casa Ocre");
  await next.press("ArrowRight");
  await expect(lead).toHaveText("Villa Lume");
  await expect(page.locator(".hero")).toHaveCount(0);
  await expect(page.locator("h1")).toHaveText("Discover your next address.");
  await expect(page.locator("#agents article")).toHaveCount(3);
  await page.locator("#agents article a").first().click();
  await expect(page).toHaveURL(/agents\/elena-marin/);
  await expect(page.locator("main")).toContainText("Fictional profile");
  await page.getByText("Preview a viewing").click();
  await expect(page).toHaveURL(/viewing\?home=villa-lume/);
  await expect(page.locator("[name=residence]")).toHaveValue("villa-lume");
});
test("chapter navigation, disclosures and preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByText("Explore collection").click();
  await expect(page.locator("#properties")).toBeFocused();
  await page.getByLabel("Previous property").click();
  await expect(page.locator(".rail h3").first()).toHaveText("Casa Ocre");
  expect(
    await page
      .locator("#properties")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await expect(
    page.getByRole("heading", { name: "Fictional testimonials" }),
  ).toBeVisible();
  await expect(page.locator("blockquote")).toHaveCount(2);
  const footer = page.locator("footer");
  for (const name of ["Privacy", "Accessibility"]) {
    const trigger = footer.getByRole("button", { name });
    await trigger.click();
    await expect(page.getByRole("dialog", { name })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await footer.getByText("Use light theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await footer.getByText("Back to top").click();
  await expect(page.locator("header")).toBeFocused();
  await page.getByRole("link", { name: "Scroll to selected homes" }).click();
  await expect(page.locator("#properties")).toBeFocused();
  await page.getByText("Preview a viewing").click();
  await expect(page).toHaveURL(/\/viewing$/);
});
test("market directory links to matching homes and related residences", async ({
  page,
}) => {
  await page.goto("/agents");
  await page.getByText("Inés Soler").click();
  await page.locator("main").getByText("Casa Ocre").click();
  await expect(page.locator("h1")).toHaveText("Casa Ocre");
  await expect(page.locator("main")).toContainText("Inés Soler");
  await expect(page.locator("main .card")).toHaveCount(2);
});
