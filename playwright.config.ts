import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    reducedMotion: "no-preference",
  },
  projects: [
    {
      name: "webkit-iphone-15-pro",
      use: {
        ...devices["iPhone 15 Pro"],
        browserName: "webkit",
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-iphone-16-pro",
      use: {
        ...devices["iPhone 16 Pro"],
        browserName: "webkit",
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-iphone-17-pro-max-440x956",
      use: {
        ...devices["iPhone 17 Pro Max"],
        browserName: "webkit",
        reducedMotion: "no-preference",
        screen: {
          width: 440,
          height: 956,
        },
        viewport: {
          width: 440,
          height: 956,
        },
      },
    },
    {
      name: "webkit-desktop-1366x768",
      use: {
        browserName: "webkit",
        viewport: {
          width: 1366,
          height: 768,
        },
        screen: {
          width: 1366,
          height: 768,
        },
        deviceScaleFactor: 1,
        isMobile: false,
        hasTouch: false,
        reducedMotion: "no-preference",
      },
    },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
