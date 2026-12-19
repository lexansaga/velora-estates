import { expect, test, type Page } from "@playwright/test";

async function observe(page: Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  const video = page.locator("video");
  await expect(video).toBeVisible();
  await video.evaluate((v: HTMLVideoElement) => {
    function presented(_: number, meta: VideoFrameCallbackMetadata) {
      v.dataset.displayed = String(Math.round(meta.mediaTime * 24));
      v.requestVideoFrameCallback(presented);
    }
    v.requestVideoFrameCallback(presented);
  });
  return video;
}
async function displayed(page: Page, expected: number) {
  const video = page.locator("video");
  await expect(video).toBeInViewport();
  await expect(video).toHaveAttribute("data-displayed", String(expected));
  await expect(video).toHaveJSProperty("paused", true);
}

test("rewind from below listings with native wheel or touch and hold frame zero", async ({
  page,
}, info) => {
  await observe(page);
  const mobile = info.project.name === "mobile";
  const session = await page.context().newCDPSession(page);
  const height = page.viewportSize()!.height;
  async function scroll(direction: 1 | -1) {
    const from = await page.evaluate(() => scrollY);
    if (!mobile)
      await page.mouse.wheel(0, direction * Math.floor(height * 0.65));
    else {
      const start = direction === 1 ? 700 : 140;
      const point = (y: number) => [{ x: 185, y }];
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: point(start),
      });
      for (let i = 1; i <= 5; i++)
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: point(start - direction * i * 110),
        });
      // Release after a stationary interval so native fling does not skip all landmarks.
      await page.waitForTimeout(120);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    }
    await expect.poll(() => page.evaluate(() => scrollY)).not.toBe(from);
  }
  for (
    let i = 0;
    i < 16 &&
    (await page
      .locator("#properties")
      .evaluate((el) => el.getBoundingClientRect().bottom > 0));
    i++
  )
    await scroll(1);
  await expect(page.locator("#properties")).not.toBeInViewport();
  await expect(page.locator("video")).not.toBeInViewport();
  const samples: number[] = [];
  for (let i = 0; i < 18 && (await page.evaluate(() => scrollY > 0)); i++) {
    await scroll(-1);
    const frame = await page
      .locator("#journey")
      .evaluate((el) =>
        Math.round(
          (-el.getBoundingClientRect().top /
            (el.getBoundingClientRect().height - innerHeight)) *
            287,
        ),
      );
    if (frame > 287) continue;
    await displayed(page, frame);
    samples.push(frame);
  }
  console.log(
    info.project.name,
    "presented reverse frames:",
    samples.join(" → "),
  );
  expect(samples.length).toBeGreaterThanOrEqual(6);
  expect(samples.every((n, i) => !i || n < samples[i - 1])).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.waitForTimeout(350);
  await displayed(page, 0);
});

test("an interrupted seek with a lost completion drains the final reverse request", async ({
  page,
}) => {
  const video = await observe(page);
  await video.evaluate((v: HTMLVideoElement) => {
    // Simulate a missing completion notification, not a synthetic video frame.
    v.addEventListener("seeked", (e) => e.stopImmediatePropagation(), {
      capture: true,
      once: true,
    });
    v.addEventListener(
      "seeking",
      () => scrollTo(0, (innerHeight * 5 * 73) / 287),
      { once: true },
    );
    scrollTo(0, (innerHeight * 5 * 271) / 287);
  });
  await displayed(page, 73);
});

test("a suspended decoder below listings does not permanently disable the take", async ({
  page,
}) => {
  const video = await observe(page);
  await page.evaluate(() => scrollTo(0, (innerHeight * 5 * 144) / 287));
  await displayed(page, 144);
  await video.evaluate((v: HTMLVideoElement) => {
    v.addEventListener(
      "seeked",
      (e) => {
        if (v.getBoundingClientRect().bottom <= 0) e.stopImmediatePropagation();
      },
      { capture: true },
    );
    document.querySelector("#agents")!.scrollIntoView();
  });
  await expect(video).not.toBeInViewport();
  await page.waitForTimeout(8300);
  await expect(page.locator("#journey")).toHaveClass(/scrub/);
  await page.evaluate(() => scrollTo(0, innerHeight * 2));
  await displayed(page, 115);
  await page.evaluate(() => scrollTo(0, 0));
  await displayed(page, 0);
});

test("decoder reset during a seek restores the requested frame without another scroll", async ({
  page,
}) => {
  const video = await observe(page);
  await video.evaluate((v: HTMLVideoElement) => {
    v.addEventListener("seeking", () => v.load(), { once: true });
    scrollTo(0, (innerHeight * 5 * 144) / 287);
  });
  await displayed(page, 144);
});
