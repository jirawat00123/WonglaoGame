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
      testMatch: /wheel-layout\\.spec\\.ts/,
      use: {
        ...devices["iPhone 15 Pro"],
        browserName: "webkit",
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-iphone-16-pro",
      testMatch: /wheel-layout\\.spec\\.ts/,
      use: {
        ...devices["iPhone 16 Pro"],
        browserName: "webkit",
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-iphone-17-pro-max-440x956",
      testMatch: /wheel-layout\\.spec\\.ts/,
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
      name: "webkit-result-fit-390x844",
      testMatch: /result-card-fit\\.spec\\.ts/,
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        screen: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-result-fit-440x956",
      testMatch: /result-card-fit\\.spec\\.ts/,
      use: {
        browserName: "webkit",
        viewport: { width: 440, height: 956 },
        screen: { width: 440, height: 956 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-result-fit-360x640",
      testMatch: /result-card-fit\\.spec\\.ts/,
      use: {
        browserName: "webkit",
        viewport: { width: 360, height: 640 },
        screen: { width: 360, height: 640 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        reducedMotion: "no-preference",
      },
    },
    {
      name: "webkit-desktop-1366x768",
      testMatch: /wheel-layout\\.spec\\.ts/,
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
