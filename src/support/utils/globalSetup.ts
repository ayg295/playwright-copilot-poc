import { chromium, Page } from '@playwright/test';
import chalk from 'chalk';
import fs from 'fs-extra';
import { getEnv } from './env';


const STORAGE_STATE_PATH = 'storageState.json';

async function setupDirectories() {
  try {
    const isCI = process.env.CI || process.env.GITHUB_ACTIONS;

    if (isCI) {
      // CI/CD: Just ensure directories exist (they start clean)
      fs.ensureDirSync("test-report/");
      fs.ensureDirSync("downloads");
    } else {
      // Local development: Ensure and clear directories
      fs.ensureDirSync("test-report/");
      fs.emptyDirSync("test-report/");
      fs.ensureDirSync("downloads");
      fs.emptyDirSync("downloads");
    }
  } catch (error) {
    // Log an error message if folder creation or clearing fails
    console.error("Folder not created! " + error);
  }
}

/**
 * Global setup: ensures valid storage state with sessionStorage before running tests
 */
export async function globalSetup() {
  // In CI/CD environments, always create fresh storage state (no existing file to check)
  const isCI = process.env.CI || process.env.GITHUB_ACTIONS;

  if (isCI) {
    await setupDirectories();
    console.log('🔄 CI/CD environment detected - creating fresh storage state');
    await createFreshStorageState();
  } else {
    // Local development - check if existing storage state is valid
    await setupDirectories();
    if (isStorageStateExpired(STORAGE_STATE_PATH)) {
      console.log('🔄 Storage state expired - creating fresh storage state');
      await createFreshStorageState();
    } else {
      console.log(chalk.green('✅ Using existing valid storageState.json'));
    }

  }
}

/**
 * Creates a fresh storage state by performing login and capturing session data
 */
async function createFreshStorageState() {
  getEnv();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    storageState: undefined,
    ignoreHTTPSErrors: true
  });
  const page = await context.newPage();
  await paintIQLogin(page);
  const storageState = await page.context().storageState({ path: STORAGE_STATE_PATH });
  await fs.writeFile(STORAGE_STATE_PATH, JSON.stringify(storageState, null, 2));
  await context.close();
  await browser.close();
  console.log(chalk.green('✅ Generated new storageState.json with sessionStorage'));
}

async function paintIQLogin(page: Page) {
  // Go to PaintIQ login page
  await goToPaintIQLoginPage(page);
  // Perform login using the loginPage helper
  await page.getByRole('textbox', { name: 'Email' }).fill(process.env.CodyUser, { timeout: 30000 });
  await page.getByRole('button', { name: /submit/i }).click({ timeout: 30000 });
  await page.locator('[value="Password"]').click();

  // Determine password based on environment
  const password = process.env.ENV.includes('qa') || process.env.ENV.includes('dev') ? process.env.CodyPass : process.env.ProdPass;
  const envLabel = process.env.ENV.includes('qa') || process.env.ENV.includes('dev') ? 'QA/DEV' : 'Production';

  if (!password) {
    throw new Error(`Environment variable for ${envLabel} password is not set.`);
  }

  await page.getByRole('textbox', { name: /Password/i }).fill(password, { timeout: 30000 });
  await page.getByRole('button', { name: /submit/i }).click({ timeout: 30000 });

  await page.waitForURL(`${process.env.BASEURL}`, { waitUntil: 'commit', timeout: 60000 });
  console.log('[AUT]', 'Login successful!');
  await page.waitForTimeout(3000); // Extra buffer time
}

async function goToPaintIQLoginPage(page: Page) {
  await page.goto(process.env.login);
  const locator = page.locator('button[data-testid="loginButton"]');
  await locator.waitFor({ state: 'visible', timeout: 30000 });
  await locator.click();
  await page.waitForLoadState('load');
  await page.waitForURL(process.env.DarwinLogin, { waitUntil: 'commit', timeout: 30000 });
}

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