import { test, expect } from "@playwright/test";

test("narrow phone, landscape and tablet bounds", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Viewport matrix runs once");
  const failures: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.url());
  });
  page.on("pageerror", (err) => failures.push(err.message));
  for (const path of [
    "/",
    "/collection",
    "/collection/haus-firn",
    "/collection/casa-ocre",
    "/viewing",
    "/about",
    "/agents",
    "/agents/lukas-keller",
  ]) {
    await page.goto(path);
    await page.locator("h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [320, 568],
      [740, 360],
      [768, 1024],
      [920, 820],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect.soft(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
    if (path.startsWith("/collection/")) {
      for (const room of ["Exterior", "Living room", "Dining room"]) {
        await page.getByRole("button", { name: room, exact: true }).click();
        await page
          .locator('.gallery img[alt$="' + room + '"]')
          .first()
          .evaluate(async (el) => {
            await (el as HTMLImageElement).decode();
          });
      }
    }
  }
  expect(failures).toEqual([]);
});
