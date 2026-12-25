// Starting config for Blocks 1–4. Provided by the mentor; you rewrite it yourself in Block 5.
// Every value matches the main storefront suite (astral-e2e-pw) unless a comment says otherwise.
import { defineConfig, devices } from '@playwright/test';

// The app and its API run locally.
// createUserInState must create users on the same API the app talks to.
const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173';
const apiBaseURL = process.env.E2E_API_BASE_URL ?? 'http://127.0.0.1:3412';
const repoRoot = process.cwd();
const CI = !!process.env.CI;

export default defineConfig({
    testDir: './tests',

    fullyParallel: true,
    // No retries: the Definition of Done is five consecutive green runs, and a retry would hide a flaky one.
    retries: 0,
    forbidOnly: CI,

    // A test that is not done in a minute is stuck, not slow.
    timeout: 60_000,
    // The time a web-first assertion keeps retrying, e.g. expect(locator).toBeVisible().
    expect: { timeout: 5_000 },

    // The HTML report is our only report. Open it with: npx playwright show-report
    reporter: [['list'], ['html', { open: 'never' }]],

    webServer: process.env.E2E_BASE_URL
        ? undefined
        : [
              {
                  command:
                      'APP_MODE=test TEST_CONTROL_KEY=e2e-control API_TOKEN_SECRET=e2e-secret PORT=3412 npm start',
                  url: `${apiBaseURL}/openapi.json`,
                  reuseExistingServer: !process.env.CI,
                  timeout: 120_000,
              },
              {
                  command: `VITE_API_ORIGIN=/api VITE_API_PROXY_TARGET=http://127.0.0.1:3412 ${repoRoot}/node_modules/.bin/vite ${repoRoot}/apps/web --config ${repoRoot}/apps/web/vite.config.ts --host 127.0.0.1 --port 4173`,
                  url: `${baseURL}/`,
                  reuseExistingServer: !process.env.CI,
                  timeout: 120_000,
              },
          ],

    use: {
        baseURL,

        // The storefront marks its elements with data-testid, which is also Playwright's default.
        // It is written out so that getByTestId(TEST_IDS.x) does not depend on a default.
        testIdAttribute: 'data-testid',

        // How long a single click or fill waits for the element to become actionable, and how long page.goto may take.
        actionTimeout: 15_000,
        navigationTimeout: 30_000,

        // The storefront is a PWA. Its service worker sits between the page and the network,
        // which hides requests from page.route and waitForResponse (Block 6).
        serviceWorkers: 'block',

        // Kept for failed tests only. The HTML report shows them under the failure.
        screenshot: 'only-on-failure',
        // Unlike the main suite, which records no video. Block 1 asks you to find the video in the report.
        video: 'retain-on-failure',
        // Traces are recorded now because Block 3 is built on the trace of a red run.
        // You open them in Block 3, not before.
        trace: 'retain-on-failure',
    },

    projects: [
        {
            // The main suite emulates Pixel 9, and the mobile and desktop layouts really differ:
            // some elements in the locator inventory exist on only one of them.
            name: 'mobile',
            use: { ...devices['Pixel 9'] },
        },
    ],
});
