import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const preinstalledChromium =
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
const hasPreinstalled = fs.existsSync(preinstalledChromium);

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    headless: true,
    launchOptions: hasPreinstalled
      ? {
          executablePath: preinstalledChromium,
          args: ['--no-sandbox', '--disable-setuid-sandbox'],
        }
      : undefined,
  },
  webServer: {
    command: 'PORT=3100 FACILITATOR_PIN=7429 tsx server.ts',
    url: 'http://127.0.0.1:3100/#/lesson',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
