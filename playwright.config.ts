import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  testMatch: 'test-ui.ts',
  timeout: 90000,
  use: {
    baseURL: 'http://localhost:8080',
    screenshot: 'on',
  },
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:8080',
    reuseExistingServer: true,
    timeout: 10000,
  },
})
