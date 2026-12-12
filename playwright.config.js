import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173/vot-ono-coffee/";

export default defineConfig({
  testDir: "./tests/browser",
  use: {
    browserName: "chromium",
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
  },
});
