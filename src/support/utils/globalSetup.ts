import { chromium, Page } from '@playwright/test';
import chalk from 'chalk';
import fs from 'fs-extra';

const STORAGE_STATE_PATH = 'storageState.json';
const REPORT_DIR = 'test-report';
const DOWNLOAD_DIR = 'downloads';

/** Sets up required directories, clearing them in local dev only. */
function setupDirectories(): void {
  const isCI = process.env.CI || process.env.GITHUB_ACTIONS;
  const dirs = [REPORT_DIR, DOWNLOAD_DIR];

  dirs.forEach(dir => {
    fs.ensureDirSync(dir);
    if (!isCI) fs.emptyDirSync(dir);
  });
}

/**
 * Global setup: ensures valid storage state with sessionStorage before running tests
 */
export async function globalSetup(): Promise<void> {
  const isCI = process.env.CI || process.env.GITHUB_ACTIONS;
  setupDirectories();

  if (isCI) {
    console.log('🔄 CI/CD environment - creating fresh storage state');
    await createFreshStorageState();
  } else if (isStorageStateExpired(STORAGE_STATE_PATH)) {
    console.log('🔄 Storage state expired - creating fresh storage state');
    await createFreshStorageState();
  } else {
    console.log(chalk.green('✅ Using existing valid storageState.json'));
  }
}

/**
 * Creates a fresh storage state by performing login and capturing session data.
 */
async function createFreshStorageState(): Promise<void> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, storageState: undefined });
  const page = await context.newPage();

  await paintIQLogin(page);
  await context.storageState({ path: STORAGE_STATE_PATH });

  await context.close();
  await browser.close();
  console.log(chalk.green('✅ Generated new storageState.json'));
}

/**
 * Performs PaintIQ login flow.
 */
async function paintIQLogin(page: Page): Promise<void> {
  await goToPaintIQLoginPage(page);

  // Enter email and submit
  await page.getByRole('textbox', { name: 'Email' }).fill(process.env.DistributorUser, { timeout: 30000 });
  await page.getByRole('button', { name: /submit/i }).click({ timeout: 30000 });
  await page.locator('[value="Password"]').click();

  // Determine password based on environment
  const isNonProd = ['qa', 'dev'].some(env => process.env.ENV?.includes(env));
  const password = isNonProd ? process.env.DistributorPass : process.env.ProdPass;

  if (!password) {
    throw new Error(`Password not set for ${isNonProd ? 'QA/DEV' : 'Production'} environment`);
  }

  // Enter password and submit
  await page.getByRole('textbox', { name: /Password/i }).fill(password, { timeout: 30000 });
  await page.getByRole('button', { name: /submit/i }).click({ timeout: 30000 });
  await page.waitForLoadState('load');

  const baseUrlRegex = new RegExp(process.env.BASEURL);

  await page.waitForURL(baseUrlRegex, {waitUntil: 'commit',timeout: 60000});
  console.log("[AUT] Login successful!");
  await page.waitForTimeout(3000);
}

/**
 * Navigates to PaintIQ login page and clicks login button.
 */
async function goToPaintIQLoginPage(page: Page): Promise<void> {
  await page.goto(process.env.login);
  const loginButton = page.locator('button[data-testid="loginButton"]');
  await loginButton.waitFor({ state: 'visible', timeout: 30000 });
  await loginButton.click();
  await page.waitForLoadState('load');
  const baseUrlRegex = new RegExp(process.env.BASEURL);

  await page.waitForURL(baseUrlRegex, {waitUntil: 'commit',timeout: 30000});}

/**
 * Determines whether the storage state file at the specified path is expired.
 *
 * This function checks if the file exists, is non-empty, and contains a valid
 * session cookie (`__Secure-next-auth.session-token`) that has not expired.
 * It returns `true` if:
 * - The file does not exist,
 * - The file is empty,
 * - The file cannot be parsed as JSON,
 * - The session cookie is missing,
 * - The session cookie has an `expires` property and it is in the past.
 *
 * @param path - The file path to the storage state JSON file.
 * @returns `true` if the storage state is expired or invalid, otherwise `false`.
 */
function isStorageStateExpired(path: string): boolean {
  try {
    if (!fs.existsSync(path)) return true;
    const fileContent = fs.readFileSync(path, 'utf-8').trim();
    if (!fileContent) return true;
    const storage = JSON.parse(fileContent);
    const cookies = storage.cookies || [];
    const sessionCookie = cookies.find(
      (c: any) => c.name === '__Secure-next-auth.session-token'
    );
    if (!sessionCookie) return true;
    if (sessionCookie.expires && sessionCookie.expires * 1000 < Date.now()) {
      return true; // Cookie is expired
    }
  } catch {
    return true;
  }
  return false;
}


export default globalSetup;