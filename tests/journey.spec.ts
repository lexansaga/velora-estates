import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
const finalAssets =
  process.env.REQUIRE_V4 === "1" || existsSync("public/lume/v4");
function asset(portrait: boolean, poster = false) {
  const view = portrait ? "portrait" : "desktop";
  return finalAssets
    ? `/lume/v4/${view}.${poster ? "webp" : "mp4"}`
    : `/lume/take.${poster ? "jpg" : "mp4"}`;
}
test("only the active take loads; rotate twice at a stopped frame", async ({
  page,
}, info) => {
  const portrait = info.project.name === "mobile";
  const videos = new Set<string>(),
    posters = new Set<string>();
  page.on("request", (req) => {
    const path = new URL(req.url()).pathname;
    if (path.endsWith(".mp4")) videos.add(path);
    if (/^\/lume\/(take.jpg|v4\/.*\.webp)$/.test(path)) posters.add(path);
  });
  await page.goto("/", { waitUntil: "networkidle" });
  const video = page.locator("video");
  await settled(page, 0);
  expect([...videos]).toEqual([asset(portrait)]);
  expect([...posters]).toEqual([asset(portrait, true)]);
  await scrub(page, 171 / 287);
  await settled(page, 171);
  for (const vertical of [!portrait, portrait]) {
    await page.setViewportSize(
      vertical ? { width: 390, height: 844 } : { width: 844, height: 390 },
    );
    await expect
      .poll(() =>
        video.evaluate(
          (v: HTMLVideoElement) =>
            v.currentSrc && new URL(v.currentSrc).pathname,
        ),
      )
      .toBe(asset(vertical));
    await expect
      .poll(() =>
        page
          .locator(".shot picture img")
          .evaluate(
            (img: HTMLImageElement) =>
              img.currentSrc && new URL(img.currentSrc).pathname,
          ),
      )
      .toBe(asset(vertical, true));
    await settled(page, 171);
    await page.waitForTimeout(250);
    await settled(page, 171);
    await expect(video).toBeVisible();
    await snapshot(page, vertical ? "rotate-portrait" : "rotate-desktop");
    expect(
      await video.evaluate((v: HTMLVideoElement) => [
        v.videoWidth,
        v.videoHeight,
      ]),
    ).toEqual(finalAssets ? [vertical ? 810 : 2560, 1440] : [640, 360]);
  }
  await scrub(page, 42 / 287);
  await settled(page, 42);
});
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
      path: `design/v4/qa/${test.info().project.name}-${name}.png`,
    });
}
async function settled(page: Page, index: number) {
  const video = page.locator("video");
  await expect
    .poll(() =>
      video.evaluate((v: HTMLVideoElement) =>
        v.readyState >= 2 && !v.seeking && v.paused ? v.currentTime : -1,
      ),
    )
    .toBeCloseTo(index / 24, 4);
}
test("single paused take: forward, backward, door, endpoints and rapid reversal", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("video")).toHaveCount(1);
  await expect(page.locator(".hero,.camera")).toHaveCount(0);
  const video = page.locator("video");
  await settled(page, 0);
  await video.evaluate((v: HTMLVideoElement) => {
    function report(_: number, metadata: VideoFrameCallbackMetadata) {
      v.dataset.presented = String(Math.round(metadata.mediaTime * 24));
      v.requestVideoFrameCallback(report);
    }
    v.requestVideoFrameCallback(report);
  });
  expect(
    await video.evaluate((v: HTMLVideoElement) => [
      v.duration,
      v.autoplay,
      v.muted,
      v.playsInline,
    ]),
  ).toEqual([12, false, true, true]);
  const range = await page.request.get(
    await video.evaluate((v: HTMLVideoElement) => v.currentSrc),
    { headers: { Range: "bytes=0-99" } },
  );
  expect(range.status()).toBe(206);
  const rail = page.getByRole("progressbar");
  const top = (await rail.boundingBox())!.y;
  await page.evaluate(() =>
    document.addEventListener(
      "scrollend",
      () => (document.body.dataset.scrolled = "true"),
      { once: true },
    ),
  );
  await page.keyboard.press("PageDown");
  await expect(page.locator("body")).toHaveAttribute("data-scrolled", "true");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  for (const frame of [0, 86, 143, 201, 287, 277, 230, 215, 144, 143, 142, 0]) {
    await scrub(page, frame / 287);
    await settled(page, frame);
    const i = Math.min(4, Math.floor((frame / 287) * 5));
    await expect(rail).toHaveAttribute("aria-valuenow", String(i + 1));
    expect((await rail.boundingBox())!.y).toBeCloseTo(top, 0);
    await expect(page.locator("#journey .copy :is(h1,h2)")).toHaveText(
      titles[i],
    );
    if ([0, 86, 143, 201, 287].includes(frame))
      await snapshot(page, `frame-${frame}`);
    if ([143, 287].includes(frame)) {
      await expect(video).toHaveAttribute("data-presented", String(frame));
      await page.waitForTimeout(400);
      await settled(page, frame);
      await expect(video).toHaveAttribute("data-presented", String(frame));
    }
  }
  await page.evaluate(async () => {
    for (const i of [275, 15, 260, 8, 210, 72, 143]) {
      scrollTo(0, (innerHeight * 5 * i) / 287);
      await new Promise(requestAnimationFrame);
    }
  });
  await settled(page, 143);
  await expect(video).toHaveAttribute("data-presented", "143");
  await page.setViewportSize({ width: 760, height: 410 });
  await page.waitForTimeout(200);
  await settled(page, 143);
  await scrub(page, 1);
  await settled(page, 287);
  expect(await video.evaluate((v: HTMLVideoElement) => v.played.length)).toBe(
    0,
  );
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
  await settled(page, 287);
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
  test(`${mode} offers a poster without pinning`, async ({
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
    await expect(page.locator("#journey")).not.toHaveClass(/scrub/);
    await expect(page.locator("h1")).toHaveText(titles[0]);
    await expect
      .poll(() =>
        page
          .locator(".shot picture img")
          .evaluate((img: HTMLImageElement) =>
            img.naturalWidth ? new URL(img.currentSrc).pathname : "",
          ),
      )
      .toBe(asset(info.project.name === "mobile", true));
    expect(
      await page.evaluate(
        () =>
          performance
            .getEntriesByType("resource")
            .filter((r) => r.name.endsWith(".mp4")).length,
      ),
    ).toBe(0);
    if (mode === "reduced") {
      await snapshot(page, "reduced");
      await page.getByText("Play film").click();
      await expect
        .poll(() =>
          page
            .locator("video")
            .evaluate((v: HTMLVideoElement) => v.currentTime),
        )
        .toBeGreaterThan(0);
      await page.getByText("Pause film").click();
      await expect(page.locator("video")).toHaveJSProperty("paused", true);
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
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    await scrub(page, 0.97);
    await settled(page, Math.round(0.97 * 287));
    const action = page.getByText("Explore Villa Lume");
    await expect(action).toBeInViewport({ ratio: 1 });
    await expect(action).toHaveCSS("opacity", "1");
    await snapshot(page, `final-${width}`);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("unavailable media falls back to an unpinned poster", async ({ page }) => {
  await page.route("**/*.mp4", (r) => r.abort());
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#journey")).not.toHaveClass(/scrub/);
  await expect(page.locator("#residence")).toBeInViewport();
  await snapshot(page, "fallback");
  await page.getByText("Explore collection").click();
  await expect(page.locator("#properties")).toBeFocused();
});
