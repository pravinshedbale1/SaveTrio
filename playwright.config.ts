import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:5175/SaveTrio/',
    browserName: 'chromium',
    viewport: { width: 360, height: 800 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5175 --strictPort',
    url: 'http://127.0.0.1:5175/SaveTrio/',
    env: { VITE_USE_FIREBASE_EMULATORS: 'true', VITE_SHOW_EMAIL_PASSWORD: 'true' },
    reuseExistingServer: false,
  },
})
