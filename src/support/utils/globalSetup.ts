/**
 * @file global-setup.ts
 * @description 
 * Core Authentication & Session Management for Playwright-BDD.
 * 
 * KEY FEATURES:
 * 1. Self-Healing Auth: Automatically detects missing or expired sessions and 
 *    performs a fresh browser login to refresh storage state files.
 * 
 * 2. Atomic File Locking: Implements a "Single-Worker" pattern using .lock files. 
 *    If multiple workers detect an expired session simultaneously, they will 
 *    queue up, allowing only one worker to perform the login while others wait.
 * 
 * 3. Priority Resolution: Supports session selection via Environment Variables 
 *    (TEST_USER), Gherkin Scenario Tags (@user:Distributor), or Feature Tags.
 * 
 * 4. Lazy-Loading: Skips pre-login in Global Setup unless explicitly requested, 
 *    allowing the Test Fixtures to resolve and create users on-demand.
 * 
 * @usage
 * - Tags: Add `@user:Cody` or `@user:Distributor` to .feature files.
 * - Manual: Add `@noSSlogin` to bypass session storage for login-flow testing.
 */


import { chromium, Page } from '@playwright/test';
import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';

// Define the directory for auth files
const AUTH_DIR = 'playwright/.auth';
const REPORT_DIR = 'test-report';
const DOWNLOAD_DIR = 'downloads';

/** 
 * Define a generic User interface so the functions 
 * work for Admin, Cody, or any future user types. 
 */
interface AuthUser {
  email: string | undefined;
  password: string | undefined;
  storagePath: string;
  label: string;
  dashboardUrl: string;
}

/** Cookie interface for storage state parsing */
interface StorageCookie {
  name: string;
  value: string;
  expires?: number;
}

/** 
 * User configuration map: Centralized place to manage credentials
 */
export const USERS: Record<string, AuthUser> = {
  CODY: {
    email: process.env.CodyUser,
    password: (['qa', 'dev'].some(env => process.env.ENV?.includes(env))) ? process.env.CodyPass : process.env.ProdPass,
    storagePath: path.join(AUTH_DIR, 'CodyUser.json'),
    label: 'Cody (Default/Tech)',
    dashboardUrl: process.env.BASEURL || ''
  },
  DISTRIBUTOR: {
    email: process.env.DistributorUser,
    password: (['qa', 'dev'].some(env => process.env.ENV?.includes(env))) ? process.env.DistributorPass : process.env.ProdDistPass,
    storagePath: path.join(AUTH_DIR, 'DistributorUser.json'),
    label: 'Distributor Admin',
    dashboardUrl: process.env.DistributorHome || ''
  },
  ACEITADMIN: {
    email: process.env.AceitadminUser,
    password: (['qa', 'dev'].some(env => process.env.ENV?.includes(env))) ? process.env.AceitadminPass : process.env.ProdAcePass,
    storagePath: path.join(AUTH_DIR, 'AceitadminUser.json'),
    label: 'Distributor IT Admin',
    dashboardUrl: process.env.DistributorHome || ''
  }
};


/** Sets up required directories, clearing them in local dev only. */
function setupDirectories(): void {
  const isCI = process.env.CI || process.env.GITHUB_ACTIONS;
  const dirs = [REPORT_DIR, DOWNLOAD_DIR, AUTH_DIR];

  dirs.forEach(dir => {
    fs.ensureDirSync(dir);
    if (!isCI && dir !== AUTH_DIR) fs.emptyDirSync(dir);
  });
}

/**
 * Resolves a valid storage state path for a given user.
 * 
 * This function is the "Gatekeeper". It checks if a session exists and is 
 * still valid (using a 5-minute buffer). If invalid, it coordinates with 
 * other parallel workers to ensure only one browser instance performs 
 * the login, preventing "Race Conditions" and duplicate login spam.
 * 
 * @param userTag - The user identifier (e.g., 'CODY', 'DISTRIBUTOR').
 * @param forceCreate - If true, ignores expiry checks and forces a fresh login.
 * @returns {Promise<string>} The absolute path to the valid storageState JSON file.
 */
export async function ensureValidSession(userTag: string, forceCreate = false): Promise<string> {
  const key = Object.keys(USERS).find(k =>
    userTag.toUpperCase().includes(k.toUpperCase()) || k.toUpperCase().includes(userTag.toUpperCase())) || 'CODY';
  const user = USERS[key];
  const lockFile = `${user.storagePath}.lock`;

  // Ensure the directory exists BEFORE any file operations
  fs.ensureDirSync(path.dirname(user.storagePath));

  // 1. FAST PATH: Return immediately if session is already valid
  if (!forceCreate && !isStorageStateExpired(user.storagePath)) {
    return user.storagePath;
  }

  // 2. QUEUE SYSTEM: Wait if another worker is already logging in.
  let waitAttempts = 0;
  while (fs.existsSync(lockFile) && waitAttempts < 30) {
    if (waitAttempts === 0) process.stdout.write(chalk.blue(`[AUTH] ${user.label} is being prepared by another worker. Waiting...`) + '\n');
    await new Promise(res => setTimeout(res, 2000));
    waitAttempts++;
  }

  // 3. RE-CHECK: Did the sibling worker fix it?
  if (!forceCreate && !isStorageStateExpired(user.storagePath)) {
    return user.storagePath;
  }

  // 4. THE WINNER: Claim the lock and perform login.
  try {
    // 'wx' flag is atomic: fails if file exists.
    fs.writeFileSync(lockFile, process.pid.toString(), { flag: 'wx' });

    const reason = forceCreate ? 'CI Environment' : 'Expired/Missing Session';
    process.stdout.write(chalk.yellow(`[AUTH] Preparing ${user.label} (${reason})...`) + '\n');
    await createFreshStorageState(user);

  } catch (err: unknown) {
    // FIX 2: Type-safe check for Node.js EEXIST error
    if (err && typeof err === 'object' && 'code' in err && err.code === 'EEXIST') {
      await new Promise(res => setTimeout(res, 2000));
      return user.storagePath;
    }
    throw err;
  } finally {
    // Safe removal. pathExistsSync prevents ENOENT if another 
    // worker already cleaned up the lock file.
    try {
      if (fs.pathExistsSync(lockFile)) {
        fs.removeSync(lockFile);
      }
    } catch (e) {
      // Silently ignore if file was deleted by another process between check and remove
    }
  }

  return user.storagePath;
}


/** Global setup: Only runs once per test suite execution */
async function globalSetup(): Promise<void> {
  setupDirectories();
  const isCI = !!(process.env.CI || process.env.GITHUB_ACTIONS);
  const isUIMode = process.argv.includes('--ui') || process.env.UI_MODE === '1';

  if (isUIMode) {
    process.stdout.write(chalk.cyan('UI Mode: Skipping pre-login (Fixture handles on-demand)') + '\n');
    return;
  }

  // Only pre-prepare if TEST_USER is explicitly passed in CLI/ENV.
  // Otherwise, we allow the Fixture to trigger the login via tags.
  const usersToPrepare = process.env.TEST_USER?.trim() ? [process.env.TEST_USER] : [];

  const failures: string[] = [];
  for (const userKeyOrTag of usersToPrepare) {
    try {
      await ensureValidSession(userKeyOrTag, isCI);
      process.stdout.write(chalk.green(`[SETUP] Success: ${userKeyOrTag}`) + '\n');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`Failed setup for ${userKeyOrTag}: ${message}`);
    }
  }
  if (failures.length > 0) {
    process.stderr.write(chalk.bgRed.white.bold('\n GLOBAL SETUP FAILED ') + '\n');
    throw new Error(`Global Setup failed: \n- ${failures.join('\n- ')}`);
  }
}

/**
 * Creates a fresh storage state by performing login and capturing session data.
 */
export async function createFreshStorageState(user: AuthUser): Promise<void> {
  const MAX_RETRIES = 2;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const browser = await chromium.launch({ headless: false });
    try {
      const context = await browser.newContext({ ignoreHTTPSErrors: true });
      const page = await context.newPage();
      await paintIQLogin(page, user);
      await context.storageState({ path: user.storagePath });
      return;
    } catch (error: unknown) {
      if (attempt === MAX_RETRIES) throw error;
      await new Promise(res => setTimeout(res, 2000));
    } finally {
      await browser.close();
    }
  }
}

/**
 * Performs PaintIQ login flow.
 */
async function paintIQLogin(page: Page, user: AuthUser): Promise<void> {
  if (!user.email || !user.password) {
    throw new Error(`[AUTH] Missing credentials for ${user.label}. Check your .env file!`);
  }

  // 2. Proceed with login flow
  await goToPaintIQLoginPage(page, user);
  process.stdout.write(chalk.dim(`[AUTH] Logging in as ${user.email}...`) + '\n');

  await page.getByRole('textbox', { name: 'Email' }).fill(user.email);
  await page.getByRole('button', { name: /submit/i }).click();
  await page.locator('[value="Password"]').click();

  await page.getByRole('textbox', { name: /Password/i }).fill(user.password);
  await page.getByRole('button', { name: /submit/i }).click();

  await page.waitForURL(user.dashboardUrl);
  process.stdout.write(chalk.green(`[AUTH] ${user.label} Login successful!`) + '\n');
}

/**
 * Navigates to PaintIQ login page and clicks login button.
 */
async function goToPaintIQLoginPage(page: Page, user: AuthUser): Promise<void> {
  if (!process.env.login) throw new Error('[AUTH] process.env.login is not set. Check your .env file.');
  if (!process.env.DarwinRedirectLogin) throw new Error('[AUTH] process.env.DarwinRedirectLogin is not set. Check your .env file.');
  await page.goto(process.env.login, { waitUntil: 'commit' });
  const loginButton = page.getByTestId('loginButton');
  await loginButton.waitFor({ state: 'visible' });
  await loginButton.click();
  await page.waitForURL(process.env.DarwinRedirectLogin, { waitUntil: 'commit' });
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
function isStorageStateExpired(filePath: string): boolean {
  try {
    if (!fs.existsSync(filePath)) return true;
    const fileContent = fs.readFileSync(filePath, 'utf-8').trim();
    if (!fileContent) return true;
    const storage = JSON.parse(fileContent);
    const cookies: StorageCookie[] = storage.cookies || [];
    const sessionCookie = cookies.find(
      (c: StorageCookie) =>
        c.name === 'next-auth.session-token' ||
        c.name === '__Secure-next-auth.session-token'
    );
    if (!sessionCookie) return true;
    if (!sessionCookie.expires || sessionCookie.expires === -1) {
      return false;
    }
    const expiryTimeMs = sessionCookie.expires * 1000;
    const bufferMs = 5 * 60 * 1000;
    const isExpired = expiryTimeMs < (Date.now() + bufferMs);
    return isExpired;
  } catch (error) {
    process.stderr.write(chalk.red(`[AUTH] Error parsing ${filePath}: ${error instanceof Error ? error.message : String(error)}`) + '\n');
    return true; // If corrupted, recreate it
  }
}


export default globalSetup;