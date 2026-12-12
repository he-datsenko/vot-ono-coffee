import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  grep: /Иллюстрации открываются/,
  retries: 2,
  use: {
    browserName: "chromium",
    baseURL: "https://he-datsenko.github.io/vot-ono-coffee/",
  },
});
