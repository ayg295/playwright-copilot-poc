import { expect } from "@playwright/test";
import { Given, Then, When } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";

// ============================================================================
// PAGE LOAD & WAIT
// ============================================================================

Then('I wait for Create Batch page to load', async function ({ createBatchPage }) {
  await createBatchPage.mixLaterButton.waitFor();
})

Given('I wait for complete details page to load', async function ({ page }) {
  await page.getByRole('button', { name: 'BATCH NOTES' }).waitFor();
  await expect(page.getByRole('heading', { name: 'Completed Mix' })).toHaveText('Completed Mix')
})

Given('I wait until my Enter Actuals are loaded', async function ({ page, mixBatchPage }) {
  await page.getByRole('button', { name: 'BATCH NOTES' }).waitFor();
  await expect(mixBatchPage.recordActualsHeading).toBeVisible();
})

Given('I wait until I see Minimum Ingredient Quantity Alert', async function ({ createBatchPage, page }) {
  await createBatchPage.continueButton.waitFor();
  await expect(page.getByRole('heading', { name: 'Minimum Ingredient Quantity' })).toHaveText('Minimum Ingredient Quantity')
})

// ============================================================================
// NAVIGATION & VERIFICATION
// ============================================================================

Then('I am navigated to the create batch page with mix ratio {string}', async function ({ createBatchPage, page }, mixRatio: string) {
  await createBatchPage.mixLaterButton.waitFor();
  expect(page.url()).toContain('batch/create');
  await expect(createBatchPage.mixRatioButton).toContainText(mixRatio);
});

Then('I am navigated to the create batch page with mix ratio {string} and RO {string}', async function ({ page, createBatchPage }, mixRatio: string, expectedRO: string) {
  await createBatchPage.mixLaterButton.waitFor();
  expect(page.url()).toContain('batch/create');
  expect(page.url()).toContain(expectedRO);
  await expect(createBatchPage.mixRatioButton).toContainText(mixRatio);
});

// ============================================================================
// FORMULA DETAILS
// ============================================================================

/**
 * Validates batch formula details using a DataTable with 'field' and 'value' columns.
 * Supported fields: 'Formula Name', 'Product Quality', 'Formula Comments', 'Standard'
 * @example
 *  Then I should see the following batch formula details:
 *   | field           | value                                               |
 *   | Formula Name    | BARCELONA RED MET.                                  |
 *   | Product Quality | U9K - Ultra 9K® Waterborne Refinish System          |
 *   | Formula Comments| Transparent Color Use GSU #5 as Gray Shade Undercoat|
 *   | Standard        | BARCELONA RED MET.                                  |
 
 */
Then('I should see the following batch formula details', async function ({ createBatchPage }, data: DataTable) {
  for (const { field, value } of data.hashes()) {
    await createBatchPage.verifyFormulaDetail(field, value);
  }
});

// ============================================================================
// BATCH AMOUNT & UOM
// ============================================================================

Then('I add Total Amount to Mix {int}', async function ({ createBatchPage }, int: number) {
  await createBatchPage.totalAmountToMix.fill(int.toString());
});

Then('I should see total amount as {string}', async function ({ createBatchPage }, expectedAmount: string) {
  const value = await createBatchPage.totalAmountToMixValue.inputValue();
  expect(value).toEqual(expectedAmount);
});

Then('I set UOM to {string}', async function ({ mixBatchPage, page }, uom: string) {
  await mixBatchPage.unitOfMeasure.click();
  await page.getByRole("option", { name: uom, exact: true }).click();
});

Then('I make batch of {int} and {string}', async function ({ createBatchPage }, int: number, uom: string) {
  await createBatchPage.mixLaterButton.waitFor();
  await createBatchPage.totalAmountToMix.fill(int.toString());
  await createBatchPage.selectUOM(uom);
  await createBatchPage.manualMixButton.click();
});

// ============================================================================
// APPLICATION BOOTH
// ============================================================================

Then('I see application booth edit field', async function ({ createBatchPage }) {
  await createBatchPage.mixLaterButton.waitFor();
  await expect(createBatchPage.applicationBoothDropdown).toBeVisible();
});

When('I click on application booth edit field', async function ({ createBatchPage }) {
  await createBatchPage.applicationBoothDropdown.click();
});

/** Select Application Booth - dependent on above step to click on dropdown first */
When('I select application booth as {string}', async function ({ page }, boothName: string) {
  await page.getByRole('option', { name: boothName, exact: true }).click();
});

Then('the application booth field is blank and editable', async function ({ createBatchPage }) {
  await expect(createBatchPage.applicationBoothDropdown).toBeVisible();
  await expect(createBatchPage.applicationBoothDropdown).toBeEnabled();
  await expect(createBatchPage.applicationBoothDropdown).toHaveValue('');
})

Then('the single active booth is preselected in the booth field', async function ({ createBatchPage }) {
  await expect(createBatchPage.applicationBoothDropdown).not.toHaveValue('');
  await expect(createBatchPage.applicationBoothDropdown).toBeDisabled();
})

Then('I see multiple application booths', async function ({ createBatchPage, page }) {
  await createBatchPage.applicationBoothDropdown.click();
  const optionCount = await page.getByRole('option').count();
  expect(optionCount).toBeGreaterThan(1);
})

// ============================================================================
// REPAIR ORDERS
// ============================================================================

When('I select {string} as the {string} repair order with amount {int}', async function ({ actionHelper, createBatchPage }, roNumber: string, position: string, amount: number) {
  const index = actionHelper.getIndexFromPosition(position);
  await createBatchPage.selectRepairOrderAndEnterAmount(index, roNumber, amount);
});

Then('I should see {int} split batch RO comboboxes', async function ({ createBatchPage }, count: number) {
  await expect(createBatchPage.splitBatchRoComboboxes).toHaveCount(count);
});

Then('I see multiple ROs tabs for the batches in view completed batch details section', async function ({ page }) {
  const roTabs = page.locator('[aria-label="Split batch tabs"] button');
  const tabCount = await roTabs.count();
  expect(tabCount).toBeGreaterThan(1);
});

// ============================================================================
// BATCH ACTIONS
// ============================================================================

Then('I save the batch id', async function ({ createBatchPage }) {
  await createBatchPage.saveBatchId();
});

Then('I click Mix Batch button on {string} as RO# in open batches', async function ({ createBatchPage }, roNumber: string) {
  await createBatchPage.clickMixBatchByRONumber(roNumber);
});

When('I select adjust batch', async function ({ createBatchPage }) {
  await createBatchPage.adjustButton.click();
});

When('I select continue batch', async function ({ createBatchPage }) {
  await createBatchPage.continueButton.click();
});

When('I cancel my batch', async function ({ createBatchPage }) {
  await createBatchPage.cancelBatch();
})

// ============================================================================
// E2E SETUP
// ============================================================================

Given('I create a batch of Barcelona Red Met', async function ({ page }) {
  await page.goto('/');
  await page.getByRole('link', { name: /formula search/i }).click();

  const searchInput = page.getByRole('textbox', { name: /search/i }).first();
  await searchInput.click();
  await searchInput.fill('Red');
  await page.getByRole('button', { name: /^search$/i }).click();
  await expect(page).toHaveURL(/search-result\?searchText=/i);

  await page.getByRole('link', { name: /BARCELONA RED MET\./i }).first().click();
  await expect(page).toHaveURL(/variantPicker\//i);

  await page.getByRole('heading', { name: /^STANDARD$/i }).click();
  await expect(page.getByText(/Formula Ingredients/i)).toBeVisible();

  await page.getByRole('button', { name: /Mix-a-Batch/i }).first().click();
  await expect(page.getByRole('heading', { name: /Batch Details/i })).toBeVisible();
});
