// Import Playwright test config and device descriptors
import { defineConfig, devices } from '@playwright/test';
// Import Playwright BDD config and cucumber reporter
import { defineBddConfig, cucumberReporter } from 'playwright-bdd';
// Import custom environment utility
import { getEnv } from './src/support/utils/env';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load environment variables (handles .env.default, .env.local, and {env} templates)
getEnv();

// Set default device and headless mode
const device = process.env.DEVICES || 'chromium';
const headless = process.env.HEADLESS !== 'false'; // Default to headless=true
const workers = Number(process.env.WORKERS) || 4;
//process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';// only when local testing

const args = process.argv;
// findLastIndex ensures we skip @ignore and grab the specific tag at the end
const tagIndex = args.findLastIndex((arg) => arg.startsWith("@"));
const tagName = tagIndex !== -1 ? args[tagIndex].replace("@", "") : "general";
const reportFolder = `${tagName}`;

// Define the directory and step files for BDD tests
const testDir = defineBddConfig({
  features: './src/test/features/**/*.feature', // Recursively include all feature files
  steps: [
    './src/support/utils/fixtures.ts',        // Common fixtures
    './src/test/steps/**/*.ts',               // Include all step files  
  ],
  importTestFrom: './src/support/utils/fixtures.ts',
  disableWarnings: { importTestFrom: true }
});

// Browser configurations - viewport set per project
const allBrowsers = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1920, height: 1080 } } },
  { name: 'msedge', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: { width: 1920, height: 1080 } } },
  { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1920, height: 1080 } } },
];

/**
 * Build projects array based on DEVICES env variable
 * Usage:
 *   DEVICES=chromium          - Single browser (default)
 *   DEVICES=firefox           - Firefox only
 *   DEVICES=iphone12          - Mobile device
 *   DEVICES=chromium,firefox  - Multiple browsers
 *   DEVICES=all               - All browsers
 */
let projects: any[] = [];

if (device === 'all') {
  projects = [...allBrowsers];
} else if (device === 'iphone12') {
  projects.push({
    name: 'Mobile Safari',
    use: { ...devices['iPhone 12'], isMobile: true },
  });
} else if (device === 'pixel5') {
  projects.push({
    name: 'Mobile Chrome',
    use: { ...devices['Pixel 5'], isMobile: true },
  });
} else {
  // Support comma-separated browsers: "chromium,firefox,msedge"
  device.split(',').forEach(d => {
    const browser = allBrowsers.find(b => b.name === d.trim());
    if (browser) projects.push(browser);
  });
  // Fallback to chromium
  if (!projects.length) projects = [allBrowsers[0]];
}

// Export the Playwright test configuration
export default defineConfig({
  testDir, // Directory for test files (BDD features)
  timeout: 120000, // Global test timeout increased to 120 seconds
  fullyParallel: true, // Enable parallel execution of tests
  workers, // Number of parallel workers (adjust as needed)


  reporter: [
    ['list'],
    // HTML reporter (does not open automatically)
    ['html', { open: 'never', outputFolder: `test-report/${reportFolder}` }],
    // Zephyr integration (commented out) Uncomment when you need it and have API Token
    ['playwright-zephyr/lib/src/cloud', {
      projectKey: 'GCP', // <-- Replace with your project key
      authorizationToken: process.env.ZEPHYR_API_TOKEN, // <-- Replace with your authorization token
      autoCreateTestCases: true, // Automatically create test cases if they don't exist
      testCycle: {
        name: `Paint IQ Regression Run - ${new Date().toISOString()}`,
        folderId: process.env.TEST_CYCLE_FOLDER_ID,
        statusName: 'Approved',
      },
    }],
  ],
  globalSetup: path.resolve(__dirname, 'src/support/utils/globalSetup.ts'),
  use: {
    baseURL: process.env.BASEURL,
    headless,
    screenshot: 'on',
    trace: 'on',
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
    viewport: { width: 1920, height: 1080 },
    actionTimeout: Number(process.env.ACTION_TIMEOUT) || 30000, // Timeout for actions (default 30s)
    navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT) || 60000, // Navigation timeout (default 60s)

  },
  expect: {
    timeout: 10000, // Expect assertion timeout (default 10s)
  },
  projects, // Array of browser/device projects

});