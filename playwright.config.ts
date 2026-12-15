import { defineConfig } from "@playwright/test";
const port = process.env.LPG_TEST_PORT ?? "4313";
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    channel: "chrome",
    reducedMotion: "reduce",
  },
  webServer: {
    command:
      process.env.LPG_TEST_EXPORT === "1"
        ? "node serve.mjs"
        : "node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port " +
          port,
    url: baseURL,
    env: { LPG_TEST_PORT: port },
    reuseExistingServer: process.env.LPG_TEST_REUSE === "1",
    timeout: 90000,
  },
  workers: 1,
});
