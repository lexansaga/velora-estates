import { test, expect, type Page } from "@playwright/test";
const titles = [
  "Beyond the ordinary.",
  "Designed around the way you live.",
  "Space to call your own.",
  "A different perspective.",
  "Discover your next address.",
];
async function scrub(page: Page, p: number) {
  await page
    .locator("#journey")
    .evaluate(
      (el, p) =>
        scrollTo(
          0,
          el.getBoundingClientRect().top +
            scrollY +
            (el.getBoundingClientRect().height - innerHeight) * p,
        ),
      p,
    );
}
async function snapshot(page: Page, name: string) {
  if (process.env.QA)
    await page.screenshot({
      path: `design/v3/qa/${test.info().project.name}-${name}.png`,
    });
}
test("native scroll, reversible plate motion, progress, final action", async ({
  page,
}, info) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveText(titles[0]);
  const shots = page.locator(".shot");
  await expect(shots).toHaveCount(5);
  const rail = page.getByRole("progressbar");
  const top = (await rail.boundingBox())!.y;
  const first = shots.first().locator(".camera");
  const start = await first.evaluate((el) => getComputedStyle(el).transform);
  await page.keyboard.press("PageDown");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  for (const i of [0, 1, 2, 3, 4, 2, 0]) {
    await scrub(page, [0.08, 0.3, 0.5, 0.7, 0.96][i]);
    await expect(rail).toHaveAttribute("aria-valuenow", String(i + 1));
    expect((await rail.boundingBox())!.y).toBeCloseTo(top, 0);
    const shot = shots.nth(i);
    await expect(shot.locator(".copy")).toHaveCSS("opacity", "1");
    await expect(shot.getByRole("heading")).toHaveText(titles[i]);
    await expect(shot.locator(".camera")).toHaveCSS("opacity", "1");
    await expect(shot.locator("img.base")).toBeVisible();
    await expect(shot.locator("img.base")).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        shot
          .locator("img.base")
          .evaluate((el: HTMLImageElement) => el.currentSrc),
      )
      .toContain(
        info.project.name === "mobile" ? "-mobile.webp" : "-wide.webp",
      );
    await snapshot(page, `shot-${i + 1}`);
  }
  expect(await first.evaluate((el) => getComputedStyle(el).transform)).not.toBe(
    start,
  );
  await scrub(page, 0.2);
  await expect
    .poll(() =>
      shots
        .nth(1)
        .locator(".camera")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBeCloseTo(0.5, 1);
  await expect(first).toHaveCSS("opacity", "1");
  await scrub(page, 0.96);
  const action = page.getByRole("link", { name: "Explore Villa Lume" });
  await expect(action).toHaveCSS("opacity", "1");
  await action.click();
  await expect(page).toHaveURL(/collection\/villa-lume$/);
  await expect(page.locator(".gallery img").first()).toHaveAttribute(
    "src",
    /02-wide/,
  );
  await page.getByRole("button", { name: "Twilight", exact: true }).click();
  await expect(page.locator(".gallery img").first()).toHaveAttribute(
    "src",
    /05-wide/,
  );
});
test("keyboard menu, shortcut and listings", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator("nav").getByText("Skip to residence").click();
  const action = page.getByText("Explore Villa Lume");
  await expect(action).toBeFocused();
  await expect(action).toBeInViewport();
  await expect(action).toHaveCSS("opacity", "1");
  await page.getByText("Explore collection").click();
  await expect(page.locator("#properties")).toBeFocused();
});
test("audio needs intent, loops across shots and stops on exit", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (/tide\.(ogg|m4a)/.test(r.url())) requests.push(r.url());
  });
  await page.addInitScript(() => {
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      document.documentElement.dataset.loop = String(
        this.loop && this.buffer!.duration > 23,
      );
      this.addEventListener(
        "ended",
        () => (document.documentElement.dataset.loop = "ended"),
      );
      original.apply(this, args);
    };
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(requests).toEqual([]);
  const toggle = page.getByRole("button", { name: /Sound/ });
  await expect(toggle).toHaveText("Sound off");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-loop", "true");
  await scrub(page, 0.65);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveText("Sound on");
  expect(requests).toHaveLength(1);
  await page.locator("#properties").evaluate((el) => el.scrollIntoView());
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).toHaveAttribute("data-loop", "ended");
});
for (const mode of ["reduced", "no-script"])
  test(`${mode} has five readable static frames`, async ({
    browser,
    baseURL,
  }, info) => {
    const page = await browser.newPage({
      baseURL,
      viewport: info.project.use.viewport,
      javaScriptEnabled: mode !== "no-script",
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    await page.goto("/");
    const shots = page.locator(".shot");
    await expect(shots).toHaveCount(5);
    let bottom = 0;
    for (const shot of await shots.all()) {
      const box = (await shot.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(bottom - 1);
      bottom = box.y + box.height;
      await expect(shot.locator(".camera")).toHaveCSS("transform", "none");
      await expect(shot.locator(".copy")).toHaveCSS("opacity", "1");
    }
    await page.getByText("Explore Villa Lume").click();
    await expect(page).toHaveURL(/collection\/villa-lume$/);
    await page.close();
  });
test("short and narrow layout keeps invitation accessible", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  for (const [width, height] of [
    [320, 568],
    [740, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await scrub(page, 0.97);
    const action = page.getByText("Explore Villa Lume");
    await expect(action).toBeInViewport({ ratio: 1 });
    await expect(action).toHaveCSS("opacity", "1");
    await snapshot(page, `final-${width}`);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
