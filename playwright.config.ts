import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3210);
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  reporter: [["list"]],
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${port}`,
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    launchOptions: { args: ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : [])] },
  },
  // Tests run against the production build. Run npm run build first.
  ...(process.env.BASE_URL ? {} : { webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: false } }),
});
