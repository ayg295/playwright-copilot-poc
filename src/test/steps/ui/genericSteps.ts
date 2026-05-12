import { expect, Locator } from "@playwright/test";
import { Given, PageObjectMap, Then, When } from "../../../support/utils/fixtures";
import chalk from "chalk";
import { DataTable } from "playwright-bdd";
import fs from 'fs/promises';

// ============================================================================
// NAVIGATION & PAGE
// ============================================================================

When('I navigate to {string}', async function ({ page }, url: string) {
  await page.goto(url);
})

Then('I am on {string} page', async function ({ page }, pageName: string) {
  await page.waitForLoadState('load');
  await expect(page).toHaveTitle(pageName);
});

Then('I should be on the {string} page', async function ({ page }, pageName: string) {
  await expect(page).toHaveTitle(pageName);
  await expect(page.getByRole('heading', { name: pageName })).toHaveText(pageName);
});

Then('the url contains {string}', async function ({ page }, url: string) {
  await page.waitForLoadState('load');
  expect(page.url()).toContain(url)
});

Then('I reload the page', async function ({ page }) {
  await page.reload();
})

/**
 * Clicks a link from the left navigation menu by its name.
 * @param name - 'Dashboard', 'Formula Search', 'Preferences', 'Favorites', 'Mix History', 'Orders', 'Shop Catalog'
 */
When('I select the {string} from the left navigation menu', async function ({ page }, name: string) {
  await page.getByRole('link', { name: new RegExp(name, 'i') }).click();
  await page.waitForLoadState();
});

/**
 * Clicks a sub menu from the left navigation menu by its name after expanding the correct left nav accordion.
 * Automatically expands the parent accordion menu if it is collapsed.
 * @param mainMenu - Parent menu name
 * @param subMenu - 'Invoices', 'Repair Kits', 'Formula Search', 'Favorites', 'Mix History'
 */
When('I click on {string} main menu and select {string} sub menu from the left navigation menu', async function ({ sharedPage }, mainMenu: string, subMenu: string) {
  await sharedPage.selectSubMenuFromLeftNav(mainMenu, subMenu);
});

// ============================================================================
// HEADINGS Validation
// ============================================================================

Then('I should see a heading level {int} reading {string}', async function ({ page,invHomePage }, levelNum: number, heading: string) {
  if(heading.includes("<respective_org>") ){
    await console.log("print: "+heading.replace("<respective_org>", invHomePage.selectedOrg));
    await expect(page.getByRole('heading', { level: levelNum, name: heading.replace("<respective_org>", invHomePage.selectedOrg) })).toBeVisible();
  }
  else{
    await expect(page.getByRole('heading', { level: levelNum, name: heading })).toBeVisible();
  }
});

Then('I should see a {string} heading', async function ({ page }, heading: string) {
  await expect(page.getByRole('heading', { name: heading })).toHaveText(heading);
});

Then('I should not see the {string} heading', async function ({ page }, heading: string) {
  await expect(page.getByRole('heading', { name: heading })).not.toBeVisible();
});

// ============================================================================
// BUTTONS & LINKS clicks and validation
// ============================================================================
When('I click the {string} button', async function ({ page }, buttonName: string) {
  await page.getByRole('button', { name: new RegExp(buttonName, 'i') }).click();  
});

When('I click the {string} link', async function ({ page }, name: string) {
  await page.getByRole('link', { name: new RegExp(name, 'i') }).click();
  await page.waitForLoadState();
});

When('I click the {string} button {int} times', async function ({ page }, buttonName: string, times: number) {
  const button = page.getByRole('button', { name: new RegExp(buttonName, 'i') }).first();
  for (let i = 0; i < times; i++) await button.click();
});

When('I click the {string} button on the {word} row', async function ({ actionHelper, page }, buttonName: string, ordinalWord: string) {
  const rowIndex = actionHelper.getIndexFromPosition(ordinalWord);
  const button = await page.getByTestId(`remove-ro-button${rowIndex}`).count()
    ? page.getByTestId(`remove-ro-button${rowIndex}`).first()
    : page.getByRole('button', { name: new RegExp(buttonName, 'i') }).nth(rowIndex);
  await button.click();
});

When('I click the {string} button on the {word} row {int} times', async function ({ actionHelper, page }, buttonName: string, ordinalWord: string, times: number) {
  const rowIndex = actionHelper.getIndexFromPosition(ordinalWord);
  const button = await page.getByTestId(`remove-ro-button${rowIndex}`).count()
    ? page.getByTestId(`remove-ro-button${rowIndex}`).first()
    : page.getByRole('button', { name: new RegExp(buttonName, 'i') }).nth(rowIndex);
  for (let i = 0; i < times; i++) await button.click();
});

/** Then I should see "confirm" button is visible or hidden, enabled or disabled */
Then('I should see {string} button is {word}', async function ({ page }, buttonName: string, status: string) {
  const buttons = page.getByRole('button', { name: new RegExp(buttonName, 'i') });
  const state = status.toLowerCase();
  if (state === 'visible') await expect(buttons.first()).toBeVisible();
  else if (state === 'hidden') await expect(buttons).toHaveCount(0);
  else if (state === 'enabled') await expect(buttons.first()).toBeEnabled();
  else if (state === 'disabled') await expect(buttons.first()).toBeDisabled();
  else throw new Error(`Unknown button state: "${status}". Use visible, hidden, enabled, or disabled.`);
});

/** Then I should be seeing following buttons visible or hidden using DataTable */
Then('I should be seeing following buttons {word}', async function ({ page }, status: string, data: DataTable) {
  for (const { Buttons } of data.hashes()) {
    const buttonLocator = expect(page.getByRole('button', { name: Buttons }));
    await (status.toLowerCase() === 'visible' ? buttonLocator.toBeVisible() : buttonLocator.not.toBeVisible());
  }
});

// ============================================================================
// TABS, CHECKBOXES & RADIO BUTTONS
// ============================================================================

When('I click the {string} tab', async function ({ page }, tabName: string) {
  await page.getByRole('tab', { name: new RegExp(tabName, 'i') }).click();
  await page.waitForTimeout(200)
});

When('I click the {string} checkbox', async function ({ page }, checkboxName: string) {
  await page.getByRole('checkbox', { name: new RegExp(checkboxName, 'i') }).check();
  await expect(page.getByRole('checkbox', { name: new RegExp(checkboxName, 'i') })).toBeChecked();
});

When('I click the {string} radio button', async function ({ page }, radioButtonName: string) {
  await page.getByRole('radio', { name: new RegExp(radioButtonName, 'i') }).click();
});

// ============================================================================
// TEXT INPUT & TEXTBOX
// ============================================================================

Then('I type {string} into the {string} textField', async function ({ page }, input: string, textbox: string) {
  const textLocator = page.getByRole('textbox', { name: new RegExp(textbox, 'i') });
  await textLocator.clear();
  await textLocator.fill(input);
});

/** Then I should see "Username" textbox is visible or hidden */
Then('I should see {string} textbox is {word}', async function ({ page }, textboxName: string, status: string) {
  const textBoxLocator = expect(page.getByRole('textbox', { name: new RegExp(textboxName, 'i') }));
  await (status.toLowerCase() === 'visible' ? textBoxLocator.toBeVisible() : textBoxLocator.not.toBeVisible());
})

// ============================================================================
// ICONS
// ============================================================================

When('I click the {string} icon', async function ({ page }, iconName: string) {
  await page.getByRole('img', { name: new RegExp(iconName, 'i') }).click();
});

// ============================================================================
// MENUS, OPTIONS & DROPDOWNS
// ============================================================================

Then('I click the {string} option', async function ({ page }, option: string) {
  await page.getByRole('option', { name: new RegExp(option, 'i') }).click();
});

Then('I click the {string} menuitem', async function ({ page }, menuItem: string) {
  await page.getByRole('menuitem', { name: new RegExp(menuItem, 'i') }).click();
});

/** Then I should be seeing following dropdown options visible using DataTable */
Then('I should be seeing following dropdown options', async function ({ page }, data: DataTable) {
  const expectedOptions = data.hashes();
  for (const option of expectedOptions) {
    await expect(page.getByRole('menuitem', { name: option.Options })).toBeVisible();
  }
});

/** This step is to change the no of rows per page by clicking on the dropdown and selecting a new value */
When('I change the rows per page to {string}', async function ({ page }, newValue: string) {
  await page.getByRole('combobox', { name: /Rows per page:/i }).click();
  await page.getByRole('option', { name: newValue }).click();
});

// ============================================================================
// ROLE-BASED GENERIC STEPS
// ============================================================================

When('I click the {word} {string} named {string}', async function ({ actionHelper, page }, ordinalWord: string, role: any, name: string) {
  const index = actionHelper.getIndexFromPosition(ordinalWord);
  await page.getByRole(role, { name: new RegExp(name, 'i') }).nth(index).click();
});

Then('I should see a {string} named {string}', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') }).first()).toBeVisible();
})

Then('I should see {int} {string} named {string}', async function ({ page }, count: number, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).toHaveCount(count);
});

Then('I should see the {string} named {string} is disabled', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).toBeDisabled();
});

Then('I should not see a {string} named {string}', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).not.toBeVisible();
})

// ============================================================================
// TEXT, WARNINGS & ALERTS
// ============================================================================

/** I should see warning/error/text stating "This field is required" */
Then('I should see a {word} stating {string}', async function ({ page }, _type: string, message: string) {
  await expect(page.getByText(message)).toBeVisible();
  process.stdout.write(chalk.yellow(`[MESSAGE] "${message}" is visible on the page.`) + '\n');
});

/** I should not see warning/error/text stating "This field is required" */
Then('I should not see a {word} stating {string}', async function ({ page }, _type: string, message: string) {
  await expect(page.getByText(message)).not.toBeVisible();
  process.stdout.write(chalk.yellow(`[MESSAGE] "${message}" is not visible on the page.`) + '\n');
});

Then('I should see an alert message {string}', async function ({ page }, message: string) {
  await expect(page.getByRole('alert').filter({ hasText: message })).toBeVisible();
})

// ============================================================================
// TABLES
// ============================================================================

/**
 * Validates column headers exist in the table via ARIA role selectors (default).
 * Pass { locator, strictOrder: true } for positional validation when column order matters.
 */
Then('I should be seeing following results Columns', async function ({ actionHelper }, data: DataTable) {
  await actionHelper.verifyColumnHeaders(data);
});

/** Verifies a row exists in the table by column name and value. */
Then('I should see {string} {string} in the table', async function ({ actionHelper }, columnName: string, value: string) {
  await actionHelper.verifyRowExists(columnName, value);
});

/** Verifies a row does not exist in the table by column name and value. */
Then('I should not see {string} {string} in the table', async function ({ actionHelper }, columnName: string, value: string) {
  await actionHelper.verifyRowNotPresent(columnName, value);
})

Then('I select the {string} {string} for batch number {string}', async function ({ actionHelper }, buttonName: string, elementType: string, batchNumber: string) {
  const buttonType = elementType === 'icon' ? 'img' : elementType as 'button' | 'img' | 'link';
  await actionHelper.clickElementInRow('batchNumber', batchNumber, buttonName, buttonType);
});

Then('I select view details by color name {string} from result', async function ({ actionHelper, searchPage }, colorName: string) {
  await actionHelper.clickElementInRow('metaData.colorName', colorName, 'Details');
  await searchPage.numberBadge.first().waitFor();
});

Then('I select the checkbox for batch number {string}', async function ({ actionHelper }, batchNumber: string) {
  const batchRow = actionHelper.rowByValue('batchNumber', batchNumber);
  await batchRow.getByRole('checkbox', { name: /select row/i }).check();
  await expect(batchRow.getByRole('checkbox', { name: /select row/i })).toBeChecked();
});

// ============================================================================
// MODALS & WINDOWS
// ============================================================================

Then('I should see {string} modal with following buttons', async function ({ page }, modalTitle: string, data: DataTable) {
  await expect(page.getByRole('heading', { name: modalTitle, level: 2 })).toBeVisible();
  const expectedButtons = data.hashes();
  for (const buttonText of expectedButtons) {
    await expect(page.getByRole('button', { name: buttonText.Buttons })).toBeVisible();
  }
});

/**
 * Asserts the title of a popup captured by actionHelper.clickAndCaptureNewPage().
 * The When step must store the popup in this.newPage before this Then step runs.
 */
Then('I should see a new window with {string} title', async function ({ }, title: string) {
  await expect(this.newPage).toHaveTitle(title);
  await this.newPage.close();
});

// ============================================================================
// FILE DOWNLOADS
// ============================================================================

/**
 * Dynamically downloads a file from any page using a string-based button name.
 * Resolves the page via 'pageFactory' and the locator via property suffix (e.g., "export" -> "exportButton").
 * Stores the filename in 'this.lastDownloadedFileName' for scenario-isolated verification.
 */
When('I click the {string} button on the {string} page to download a file', async function ({ actionHelper, pageFactory }, buttonKey: string, pageName: string) {
  const currentPage = pageFactory(pageName as keyof PageObjectMap);
  const locatorKey = (buttonKey.endsWith('Button') ? buttonKey : `${buttonKey}Button`) as keyof typeof currentPage;
  const targetLocator = currentPage[locatorKey];
  if (!targetLocator || typeof (targetLocator as Locator).click !== 'function') {
    throw new Error(`Locator "${String(locatorKey)}" not found or invalid on ${pageName} page.`);
  }
  this.lastDownloadedFilePath = await actionHelper.downloadFile(targetLocator as Locator);
  process.stdout.write(chalk.green(`[DOWNLOAD] Captured: ${this.lastDownloadedFilePath}`) + '\n');
});


Then('I verify the downloaded CSV contains all displayed user emails', async function ({ invAllOrgManagementPage }) {
  if (!this.lastDownloadedFilePath) {
    throw new Error('No download recorded. Run the download step first.');
  }
  const userEmailList = await invAllOrgManagementPage.userEmails.allInnerTexts();
  const csvContent = await fs.readFile(this.lastDownloadedFilePath, 'utf-8');
  for (const email of userEmailList) {
    expect(csvContent).toContain(email);
  }
});

/**
 * Verifies the success of a preceding download action.
 * Uses 'this.lastDownloadedFilePath' captured in the 'When' step to confirm the file exists on disk.
 */
Then('I verify a file was downloaded', async function ({ actionHelper }) {
  if (!this.lastDownloadedFilePath) {
    throw new Error('No download recorded. Ensure you run the download step before verifying.');
  }
  await actionHelper.verifyFileExists(this.lastDownloadedFilePath);
});

// ============================================================================
// UTILITIES
// ============================================================================

Given('I wait {float} seconds', async function ({ page }, seconds: number) {
  await page.waitForTimeout(seconds * 1000);
});

Then('I press {string} key', async function ({ page }, key: string) {
  await page.keyboard.press(key);
});

Then('I close any new tabs', async function ({ actionHelper }) {
  await actionHelper.closeExtraTabs();
});