const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: 'tests',
    timeout: 20000,
    retries: process.env.CI ? 1 : 0,
    use: { baseURL: 'http://127.0.0.1:8123/' },
    webServer: { command: 'python3 -m http.server 8123 --bind 127.0.0.1', url: 'http://127.0.0.1:8123/', stderr: 'ignore' },
    projects: [
        { name: 'chromium', use: devices['Desktop Chrome'] },
        { name: 'firefox', use: devices['Desktop Firefox'] },
        { name: 'webkit', use: devices['Desktop Safari'] },
        { name: 'iphone', use: devices['iPhone 15'] }
    ]
});
