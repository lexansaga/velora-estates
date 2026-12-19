import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3148";
export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  workers: 2,
  use: { baseURL },
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3148",
    url: baseURL,
    reuseExistingServer: process.env.REQUIRE_V4 !== "1",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
