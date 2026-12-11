import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:4313",
    channel: "chrome",
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 4313",
    url: "http://127.0.0.1:4313",
    timeout: 90000,
    env: { LP_LOCAL_PHOTOS: "1" },
  },
  workers: 1,
});
