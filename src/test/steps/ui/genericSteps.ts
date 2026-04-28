import { expect, Locator } from "@playwright/test";
import { Given, PageObjectMap, Then, When } from "../../../support/utils/fixtures";
import chalk from "chalk";
import { DataTable } from "playwright-bdd";

const ORDINAL_WORD_TO_INDEX: Record<string, number> = {
  first: 0,
  second: 1,
  third: 2,
  fourth: 3,
  fifth: 4,
  sixth: 5,
  seventh: 6,
  eighth: 7,
  ninth: 8,
  tenth: 9
};

function resolveOrdinalIndex(ordinalWord: string): number {
  const index = ORDINAL_WORD_TO_INDEX[ordinalWord.toLowerCase()];

  if (index === undefined) {
    throw new Error(
      `Unsupported ordinal word "${ordinalWord}". Add it to ORDINAL_WORD_TO_INDEX if needed.`
    );
  }

  return index;
}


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

Then('I should see a heading level {int} reading {string}', async function ({ page }, levelNum: number, heading: string) {
  await expect(page.getByRole('heading', { level: levelNum, name: heading })).toBeVisible();
});

Then('I should see a {string} heading', async function ({ page }, heading: string) {
  await expect(page.getByRole('heading', { name: heading })).toHaveText(heading);
});

Then('I should not see the {string} heading', async function ({ page }, heading: string) {
  await expect(page.getByRole('heading', { name: heading })).not.toBeVisible();
});

Given('I wait {float} seconds', async function ({ page }, seconds: number) {
  await page.waitForTimeout(seconds * 1000);
});

Then('I reload the page', async function ({ page }) {
  await page.reload();
})

Then('I press {string} key', async function ({ page }, key: string) {
  await page.keyboard.press(key);
  await page.waitForLoadState('load');
});

Then('I close any new tabs', async function ({ actionHelper }) {
  await actionHelper.closeExtraTabs();
});

When('I navigate to {string}', async function ({ page }, url: string) {
  await page.goto(url);
})

/**
 * Dynamically downloads a file from any page using a string-based button name.
 * Resolves the page via 'pageFactory' and the locator via property suffix (e.g., "export" -> "exportButton").
 * Stores the filename in 'this.lastDownloadedFileName' for scenario-isolated verification.
 * 
 * @example When I click the "vocGenerateReports" button on the "Reports" page to download a file
 */
When('I click the {string} button on the {string} page to download a file', async function ({ actionHelper, pageFactory }, buttonKey: string, pageName: string) {
  // 1. Get the specific Page Object
  const currentPage = pageFactory(pageName as keyof PageObjectMap);
  // 2. FIX: Cast the key to the properties of THAT specific Page Object
  const locatorKey = (buttonKey.endsWith('Button') ? buttonKey : `${buttonKey}Button`) as keyof typeof currentPage;
  // 3. Access the property safely
  const targetLocator = currentPage[locatorKey];
  // 4. Validation: Ensure it's a real locator (has Playwright methods like .click)
  if (!targetLocator || typeof (targetLocator as Locator).click !== 'function') {
    throw new Error(`Locator "${String(locatorKey)}" not found or invalid on ${pageName} page.`);
  }
  // 5. Store and Download
  this.lastDownloadedFilePath = await actionHelper.downloadFile(targetLocator as Locator);
  process.stdout.write(chalk.green(`[DOWNLOAD] Captured: ${this.lastDownloadedFilePath}`) + '\n');
});

/**
 * Verifies the success of a preceding download action.
 * Uses 'this.lastDownloadedFilePath' captured in the 'When' step to confirm the file 
 * exists on the disk, ensuring scenario-isolated verification without hardcoding filenames.
 * @example Then I verify a file was downloaded
 */
Then('I verify a file was downloaded', async function ({ actionHelper }) {
  if (!this.lastDownloadedFilePath) {
    throw new Error('No download recorded. Ensure you run the download step before verifying.');
  }
  await actionHelper.verifyFileExists(this.lastDownloadedFilePath);
});

/**
 * Validates column headers exist in the table via ARIA role selectors (default).
 * Pass { locator, strictOrder: true } for positional validation when column order matters.
 * @example
 * // Flexible (default) — verifies headers exist anywhere by role:
 * await actionHelper.verifyColumnHeaders(data);
 * // Strict — verifies headers at exact positions using a locator:
 * await actionHelper.verifyColumnHeaders(data, { locator: page.locator('th'), strictOrder: true });
 */
Then('I should be seeing following results Columns', async function ({ actionHelper }, data: DataTable) {
  await actionHelper.verifyColumnHeaders(data);
});

When('I click the {string} tab', async function ({ page }, tabName: string) {
  await page.getByRole('tab', { name: new RegExp(tabName, 'i') }).click();
  await page.waitForTimeout(200)
});

When('I click the {string} button', async function ({ page }, buttonName: string) {
  await page.getByRole('button', { name: new RegExp(buttonName, 'i') }).click();
});

When('I click the {string} icon', async function ({ page }, iconName: string) {
  await page.getByRole('img', { name: new RegExp(iconName, 'i') }).click();
});

When('I click the {string} radio button', async function ({ page }, radioButtonName: string) {
  await page.getByRole('radio', { name: new RegExp(radioButtonName, 'i') }).click();
});

/**
 * Clicks a from the left navigation menu by its name.
 * @param 'Dashboard', 'Formula Search', 'Preferences', 'Favorites', 'Mix History', 'Orders', 'Shop Catalog'
 */
When('I select the {string} from the left navigation menu', async function ({ page }, name: string) {
  await page.getByRole('link', { name: new RegExp(name, 'i') }).click();
  await page.waitForLoadState();
});

/**
 * Clicks a sub menu from the left navigation menu by its name after expanding the correct left nav accordion.
 * Automatically expands the parent accordion menu if it is collapsed.
 * @param 'Invoices', 'Repair Kits', 'Formula Search', 'Favorites', 'Mix History'
 */

When('I click on {string} main menu and select {string} sub menu from the left navigation menu', async function ({ sharedPage }, mainMenu: string, subMenu: string) {
  await sharedPage.selectSubMenuFromLeftNav(mainMenu, subMenu);
});

Then('I verify {string} button to be exist {string}', async function ({ page }, button: string, status: string) {
  const isExist = status.toLowerCase() === "true";
  if (isExist) {
    await expect(page.getByRole('button', { name: button })).toBeVisible();
  } else {
    await expect(page.getByRole('button', { name: button })).not.toBeVisible();
  }
});

Then('I should see a warning stating {string}', async function ({ page }, warning: string) {
  await expect(page.getByText(warning)).toBeVisible();
});

Then('I should not see a warning stating {string}', async function ({ page }, warning: string) {
  await expect(page.getByText(warning)).not.toBeVisible();
});

Then('I click the {string} button on batch number {string}', async function ({ sharedPage }, button: string, batch: string) {
  await sharedPage.clickRowButtonByField(batch, button);
});

//See if this can be used to click {string} {role} on batch number {number}
Then('I click the {string} icon on batch number {string}', async function ({ sharedPage }, icon: string, batch: string) {
  await sharedPage.clickRowIconByField(batch, icon);
});

Then('I click the {string} option', async function ({ page }, option: string) {
  await page.getByRole('option', { name: new RegExp(option, 'i') }).click();
});

When('I change the rows per page to {string}', async function ({ page }, newValue: string) {
  await page.getByRole('combobox', { name: /Rows per page:/i }).click();
  await page.getByRole('option', { name: newValue }).click();
});
Then('I type {string} into the {string} textField', async function ({ page }, input: string, textField: string) {
  await page.getByRole('textbox', { name: new RegExp(textField, 'i') }).fill(input);
});

/**
 * Asserts the title of a popup captured by actionHelper.clickAndCaptureNewPage().
 * The When step must store the popup in this.newPage before this Then step runs.
 * @example
 * // loginSteps.ts
 * When('I click on Employee login button', async function ({ loginPage, actionHelper }) {
 *     this.newPage = await actionHelper.clickAndCaptureNewPage(loginPage.employeeLoginButton);
 * });
 * // Then reuse this generic step:
 * Then I should see a new window with 'Sign in to your account' title
 */
Then('I should see a new window with {string} title', async function ({ }, title: string) {
  await expect(this.newPage).toHaveTitle(title);
  await this.newPage.close();
});


Then('I should see a {string} named {string}', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') }).first()).toBeVisible();
}) 

Then('I should see {int} {string} named {string}', async function ({ page }, count: number, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).toHaveCount(count);
});

Then('I should see {int} split batch RO comboboxes', async function ({ page }, count: number) {
  const splitBatchRoComboboxes = page
    .locator('[data-testid^="split-batch-dialog-work-order-text-field"]')
    .getByRole('combobox', { name: 'RO#' });

  await expect(splitBatchRoComboboxes).toHaveCount(count);
});

Then('I should see the {string} named {string} is disabled', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).toBeDisabled();
});

Then('I should see the {string} button is disabled', async function ({ page }, buttonName: string) {
  await expect(page.getByRole('button', { name: new RegExp(buttonName, 'i') })).toBeDisabled();
});

Then('I should not see a {string} named {string}', async function ({ page }, role: any, name: string) {
  await expect(page.getByRole(role, { name: new RegExp(name, 'i') })).not.toBeVisible();
}) 

When('I click the {word} {string} named {string}', async function ({ page }, ordinalWord: string, role: any, name: string) {
  const index = resolveOrdinalIndex(ordinalWord);
  await page.getByRole(role, { name: new RegExp(name, 'i') }).nth(index).click();
});

Then('I click the {word} split batch RO combobox', async function ({ createBatchPage }, ordinalWord: string) {
  const index = resolveOrdinalIndex(ordinalWord);
  await createBatchPage.clickSplitBatchRoCombobox(index);
});

Then('I enter {string} into the {word} split batch amount field', async function ({ createBatchPage }, amount: string, ordinalWord: string) {
  const index = resolveOrdinalIndex(ordinalWord);
  await createBatchPage.fillSplitBatchAmount(index, amount);
});

When('I click the {string} button {int} times', async function ({ page }, buttonName: string, times: number) {
  const button = page.getByRole('button', { name: new RegExp(buttonName, 'i') }).first();
  await expect(button).toBeVisible();

  for (let clickCount = 0; clickCount < times; clickCount++) {
    await button.click();
  }
});

When('I click the {string} button on the {word} row', async function ({ page }, buttonName: string, ordinalWord: string) {
  const rowIndex = resolveOrdinalIndex(ordinalWord);
  const rowButtonByTestId = page.getByTestId(`remove-ro-button${rowIndex}`);

  if (await rowButtonByTestId.count()) {
    await rowButtonByTestId.first().click();
    return;
  }

  await page.getByRole('button', { name: new RegExp(buttonName, 'i') }).nth(rowIndex).click();
});

When('I click the {string} button on the {word} row {int} times', async function ({ page }, buttonName: string, ordinalWord: string, times: number) {
  const rowIndex = resolveOrdinalIndex(ordinalWord);
  const rowButtonByTestId = page.getByTestId(`remove-ro-button${rowIndex}`);

  if (await rowButtonByTestId.count()) {
    for (let clickCount = 0; clickCount < times; clickCount++) {
      await rowButtonByTestId.first().click();
    }
    return;
  }

  for (let clickCount = 0; clickCount < times; clickCount++) {
    await page.getByRole('button', { name: new RegExp(buttonName, 'i') }).nth(rowIndex).click();
  }
});

Then('I type {string} into the {string} textbox', async function ({ page }, input: string, textbox: string){
  await page.getByRole('textbox', { name: new RegExp(textbox, 'i') }).clear()
  await page.getByRole('textbox', { name: new RegExp(textbox, 'i') }).fill(input);
});

