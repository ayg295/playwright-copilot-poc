import { chromium } from '@playwright/test';
import chalk from 'chalk';
import fs from 'fs-extra';
import { loginPage, setCurrPage } from '../commands/getPages';
import { getEnv } from './env';


const STORAGE_STATE_PATH = 'storageState.json';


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

/**
 * Global setup function for Playwright tests.
 * Ensures a valid storage state exists before running tests.
 * If the storage state is expired or missing, logs in and saves a new state.
 */
export async function globalSetup() {
  // Check if the storage state file is expired or missing
  if (isStorageStateExpired(STORAGE_STATE_PATH)) {
    // Load environment variables
    getEnv();

    // Launch a headless browser
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Set the current page for login commands
    setCurrPage(page);
    // Go to MSO login page
    await loginPage.goToMsoLoginPage()
    // Perform login using the loginPage helper
    await loginPage.msoLogin('CodyUser');

    // Wait for navigation to the base URL after login
    await page.waitForURL(`${process.env.BASEURL}`, { waitUntil: 'commit', timeout: 60000 });

    // Save the browser storage state to a file for later use in tests
    await page.context().storageState({ path: STORAGE_STATE_PATH });

    // Close the browser
    await browser.close();

    // Log success message
    console.log(chalk.green('Generated new storageState.json'));
  } else {
    // Log message if storage state is still valid
    console.log(chalk.blue('storageState.json is still valid, skipping login.'));
  }
}

export default globalSetup;