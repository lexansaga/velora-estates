import { expect, test, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function capture(page: Page, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((i) => i.getBoundingClientRect().width)
        .map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
    );
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  if (process.env.QA)
    await page.screenshot({
      path: `design/v3/qa/${test.info().project.name}-${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect
    .soft(results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]))
    .toEqual([]);
}
const button = (page: Page, name: string) =>
  (name.endsWith("theme") ? page.locator("header") : page).getByRole("button", {
    name,
    exact: true,
  });
async function navigate(page: Page, text: string) {
  if (await button(page,'Open menu').isVisible())
    await button(page, "Open menu").click();
  await page
    .locator("header")
    .getByRole("link", { name: text, exact: true })
    .click();
}

test("home, gallery and validation", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await button(page,'Open menu').click();
  await expect(button(page, "Use light theme")).toBeVisible();
  await page.keyboard.press('Escape');
  await capture(page, "home");
  await page.getByText("Explore residence").click();
  await expect(page.locator("h1")).toHaveText("Villa Lume");
  await button(page, "Living room").click();
  await capture(page, "details");
  await button(page, "Open image").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog")).toContainText("Dining room");
  await page.keyboard.press("Escape");
  await expect(button(page, "Open image")).toBeFocused();
  await page.getByText("Request private viewing").click();
  const field = (name: string) => page.locator(`[name=${name}]`);
  await expect(field("residence")).toHaveValue("villa-lume");
  const outbound: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || r.url().includes("example.org"))
      outbound.push(r.url());
  });
  const preview = button(page, "Preview request");
  await preview.click();
  await expect(field("visitor")).toBeFocused();
  await field("visitor").fill("  ");
  await field("email").fill("invalid");
  await field("date").fill("2000-01-01");
  await preview.click();
  await expect(page.locator(".error")).toHaveCount(3);
  await field("visitor").fill("Test Visitor");
  await field("email").fill("demo@example.org");
  await field("date").fill("2099-02-22");
  await preview.click();
  await expect(page.getByRole("dialog")).toContainText("no appointment");
  await button(page, "Edit").click();
  await expect(field("visitor")).toHaveValue("Test Visitor");
  await preview.click();
  await button(page, "Close").click();
  await expect(field("visitor")).toHaveValue("");
  expect(outbound).toEqual([]);
  expect(errors).toEqual([]);
});

test("theme, navigation, search and filters", async ({ page }, info) => {
  await page.goto("/");
  await button(page,'Open menu').click();
  await button(page, "Use light theme").click();
  await page.reload();
  await button(page,'Open menu').click();
  await expect(button(page, "Use dark theme")).toBeVisible();
  await page.keyboard.press('Escape');
  const mobile = info.project.name === "mobile";
  if (mobile) {
    await button(page, "Open menu").click();
    await page.keyboard.press("Escape");
    await expect(button(page, "Open menu")).toBeFocused();
  }
  await navigate(page, "About Velora");
  await expect(page.locator("h1")).toContainText("begins");
  await capture(page, "about-light");
  await button(page, "Use dark theme").click();
  await page.getByText("Explore the collection").click();
  await expect(page.locator(".card")).toHaveCount(3);
  await capture(page, "collection");
  const search = page.getByRole("searchbox");
  await search.fill("LUCÉRNE");
  await expect(page.locator(".card")).toHaveCount(1);
  if (mobile) await button(page, "Filters").click();
  const select = (name: string, value: string) =>
    page.getByRole("combobox", { name }).selectOption(value);
  await select("Bedrooms", "5");
  await select("Currency", "EUR");
  if (mobile) await button(page, "Show results").click();
  await expect(
    page.getByText("No residences match these filters."),
  ).toBeVisible();
  await button(page, "Clear filters").click();
  await expect(search).toHaveValue("LUCÉRNE");
  if (mobile) await button(page, "Filters").click();
  await select("Destination", "Lake Lucerne, Switzerland");
  await select("Currency", "CHF");
  await select("Price range", "10M+");
  if (mobile) await button(page, "Show results").click();
  await page
    .locator(".card")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(0);
  await page.locator(".card").click();
  await expect(page.locator("h1")).toHaveText("Haus Firn");
  await page.goBack();
  await expect(search).toHaveValue("LUCÉRNE");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
  await button(page, "Clear all").click();
  await expect(page.locator(".card")).toHaveCount(3);
  await navigate(page, "Private viewing");
  await page.locator("select[name=residence]").selectOption("haus-firn");
  await capture(page, "viewing");
});

test("agents and light discovery", async ({ page }) => {
  await page.goto("/agents");
  await capture(page, "agents");
  await page.getByText("Lukas Keller").click();
  await expect(page.locator("h1")).toHaveText("Lukas Keller");
  await capture(page, "profile");
  await button(page, "Use light theme").click();
  await page.locator("header .brand").click();
  await expect(page.locator(".hero h2")).toHaveText("Villa Lume");
  await capture(page, "home-light");
});
test("carousel controls, motion and touch", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const title = page.locator(".hero h2");
  await page.locator('.hero').evaluate(el=>el.scrollIntoView({block:'center'}));
  await button(page,'Next residence').focus();
  await expect(title).toHaveText("Villa Lume");
  await page.keyboard.press("ArrowRight");
  await expect(title).toHaveText("Haus Firn");
  await button(page, "Next residence").click();
  await expect(title).toHaveText("Casa Ocre");
  await button(page, "Next residence").click();
  await expect(title).toHaveText("Villa Lume");
  if (info.project.name === "mobile") {
    const client = await page.context().newCDPSession(page);
    for (const x of [320, 230, 160, 60, 0])
      await client.send("Input.dispatchTouchEvent", {
        type: x === 320 ? "touchStart" : x ? "touchMove" : "touchEnd",
        touchPoints: x ? [{ x, y: 350 }] : [],
      });
    await expect(title).toHaveText("Haus Firn");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await button(page, "Play slideshow").click();
  await expect(title).toHaveText(
    info.project.name === "mobile" ? "Casa Ocre" : "Haus Firn",
    { timeout: 12000 },
  );
  await button(page, "Pause slideshow").click();
  await expect(button(page, "Play slideshow")).toBeVisible();
  await page.getByText("Explore residence").click();
  await expect(page).toHaveURL(
    info.project.name === "mobile" ? /casa-ocre/ : /haus-firn/,
  );
});
