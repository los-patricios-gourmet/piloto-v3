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
      "node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port " +
      port,
    url: baseURL,
    timeout: 90000,
    env: { LP_LOCAL_PHOTOS: "1" },
  },
  workers: 1,
});
