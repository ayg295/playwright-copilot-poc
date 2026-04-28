import { expect } from "@playwright/test";
import { Then, When, Given } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";

Then('I click Mix Batch button', async function ({ createBatchPage }) {
  await createBatchPage.manualMixButton.click();
});

When('I click on Cody Painter user icon on right corner side', async function ({ createBatchPage }) {
  await createBatchPage.selectCodyPainterUserMenu();
});

Then('I add Total Amount to Mix {int}', async function ({ createBatchPage }, int: number) {
  await createBatchPage.addTotalAmountToMix(int);
});

Then('I make batch of {int} and {string}', async function ({ createBatchPage }, int: number, uom: string) {
  await createBatchPage.addTotalAmountToMix(int);
  await createBatchPage.selectUOM(uom);
  await createBatchPage.manualMixButton.click();
});

Then('I select UOM as {string}', async function ({ createBatchPage }, uom: string) {
  await createBatchPage.selectUOM(uom);
});

Then('I set UOM to {string}', async function ({ mixBatchPage, page }, uom: string) {
  await mixBatchPage.unitOfMeasure.click();
  await page.getByRole("option", { name: uom, exact: true }).click();
});

Then('I save the batch id', async function ({ createBatchPage }) {
  await createBatchPage.saveBatchId();
});

Then('I should be seeing the following formula details on Create Batch page', async function ({ page }, data) {
  //use to validate formula fields on create batch page based on Role and using for datatable
  await page.waitForLoadState('load');
  const expectedDetails = data.hashes();
  for (const detail of expectedDetails) {
    //below method uses Role
    // Assuming the key is 'details', adjust if your key is different
    await expect(page.getByRole('heading', { name: detail.details })).toHaveText(detail.details);
  }
});

When('I click on Mix A Batch button', async function ({ createBatchPage }) {
  await createBatchPage.clickMixABatch();
});

When('I click Actions on {string} complete batch', async function ({ sharedPage }, batchNumber: string) {
  await sharedPage.clickRowButtonByField(batchNumber, 'Actions');
});

Then('I should be seeing following options on Batch page', async function ({ page }, data: DataTable) {
  const expectedOptions = data.hashes();
  for (const option of expectedOptions) {
    await expect(page.getByRole('menuitem', { name: option.Options })).toBeVisible();
  }
  await page.keyboard.press("Escape");
});

When('I click on mix more on {string} complete batch', async function ({ sharedPage }, batchNumber: string) {
  await sharedPage.clickRowButtonByField(batchNumber, 'Mix More');
});

Then('I am navigated to the create batch page with the formula populated with mix ratio {string}', async function ({ createBatchPage, page }, mixRatio: string) {
  await expect(page).toHaveURL(/batch\/create/);
  await page.waitForLoadState('load');
  const mixRatioValue = await createBatchPage.mixRatioButton.inputValue();
  expect(mixRatioValue).toBe(mixRatio);
});

Then('I am navigated to the create batch page with the formula populated with mix ratio {string} and RO {string}', async function ({ page, createBatchPage }, mixRatio: string, expectedRO: string) {
  // TO DO- API calls are not fully implemented -once process API works we can use below statement
  // await commands.waitForBffResponse("batch/create",'POST',200,1000); 
  expect(page.url()).toContain('batch/create');
  expect(page.url()).toContain(expectedRO);
  const mixRatioValue = await createBatchPage.mixRatioButton.inputValue();
  expect(mixRatioValue).toBe(mixRatio);
});

Then('I should be seeing following buttons on Batch page', async function ({ page }, data: DataTable) {
  const expectedButtons = data.hashes();
  for (const buttonText of expectedButtons) {
    await expect(page.getByRole('button', { name: buttonText.Buttons })).toBeVisible();
  }
});

When('I click on mix batch on {string} open batches', async function ({ createBatchPage }, batchNumber: string) {
  await createBatchPage.clickMixBatchByBatchNumber(batchNumber);
});

When('I click on edit batch details on {string} open batches', async function ({ createBatchPage }, batchNumber: string) {
  await createBatchPage.clickEditBatchDetailsByBatchNumber(batchNumber);
});

When('I click on Split Batch button', async function ({ createBatchPage }) {
  await createBatchPage.clickSplitBatch();
});

Then('I should see {string} modal with following buttons', async function ({ page }, modalTitle: string, data: DataTable) {
  const expectedButtons = data.hashes();
  for (const buttonText of expectedButtons) {
    await expect(page.getByRole('button', { name: buttonText.Buttons })).toBeVisible();
  }
  const modalTitleLocator = page.locator(`//h2[normalize-space()="${modalTitle}"]`);
  await expect(modalTitleLocator).toBeVisible();
});

When('I choose {string} repair order combobox and enter amount {string}', async function ({ createBatchPage }, comboboxPosition: string, amount: string) {
  await createBatchPage.selectRepairOrderAndEnterAmount(comboboxPosition, amount);
});

When('I click confirm button', async function ({ createBatchPage }) {
  await createBatchPage.clickConfirmInModal();
});

Then('I should see total amount as {string}', async function ({ createBatchPage }, expectedAmount: string) {
  await createBatchPage.verifySplitBatchAmount(expectedAmount);
});

Then('I should see {string} text', async function ({ createBatchPage }, expectedText: string) {
  await createBatchPage.verifySplitBatchText(expectedText);
});

When('I click add another RO# button', async function ({ createBatchPage }) {
  await createBatchPage.clickAddAnotherROButton();
});

Then('I should see another RO combobox with Amount and remove row symbol', async function ({ createBatchPage }) {
  await createBatchPage.verifyAnotherROCombobox();
});

Then('I should see confirm button is disabled', async function ({ createBatchPage }) {
  await createBatchPage.verifyConfirmButtonIsDisabled();
});

Then('I see application booth edit field', async function ({ createBatchPage }) {
  await createBatchPage.verifyApplicationBoothEditField();
});

Then('the single active booth is preselected in the booth field', async function ({ createBatchPage }) {
  const selectedBooth = await createBatchPage.getSelectedApplicationBooth();
  expect.soft(selectedBooth).toBe('1'); // Right now only one booth '1' is active in test data
});


Then('the application booth field is blank and editable', async function ({ createBatchPage }) {
  await createBatchPage.verifyApplicationBoothEditField();
  const selectedBooth = await createBatchPage.getSelectedApplicationBooth();
  expect.soft(selectedBooth).toBe('');
});

When('I select application booth as {string}', async function ({ createBatchPage }, boothName: string) {
  await createBatchPage.selectApplicationBooth(boothName);
});

Then('I see multiple booths', async function ({ createBatchPage }) {
  const boothCount = await createBatchPage.getApplicationBoothCount();
  expect.soft(boothCount).toBeGreaterThan(1);
});

When('I click on application booth edit field', async function ({ createBatchPage }) {
  await createBatchPage.clickApplicationBoothEditField();
});

Then('I click Mix Batch button on {string} as RO# in open batches', async function ({ createBatchPage }, RONumber: string) {
  await createBatchPage.clickMakeBatchOnMultipleOrders(RONumber);
});

Then('I see multiple ROs tabs for the batches in view completed batch details section', async function ({ createBatchPage }) {
  await createBatchPage.verifyMultipleROTabsInViewCompletedBatchDetails();
});

When('I click View Batch Details on {string} complete batch', async function ({ createBatchPage }, batchNumber: string) {
  await createBatchPage.clickViewBatchDetailsByBatchNumber(batchNumber);
});

When('I select adjust batch', async function ({ createBatchPage }) {
  await createBatchPage.adjustButton.click();
});

When('I select continue batch', async function ({ createBatchPage }) {
  await createBatchPage.continueButton.click();
});

Given('I wait until my batch is Completed', async function ({ createBatchPage, page }) {
  await page.waitForLoadState('load');
  await page.getByRole('button', { name: 'BATCH NOTES' }).waitFor();
  await expect(page.getByRole('heading', { name: 'Completed Mix' })).toHaveText('Completed Mix')
})

Given('I wait until my Enter Actuals are loaded', async function ({ createBatchPage, page }) {
  await page.waitForLoadState('load');
  await page.getByRole('button', { name: 'BATCH NOTES' }).waitFor();
})

Given('I wait until I see Minimum Ingredient Quantity Alert', async function ({ createBatchPage, page }) {
  await page.waitForLoadState('load');
  await createBatchPage.continueButton.waitFor();
  await expect(page.getByRole('heading', { name: 'Minimum Ingredient Quantity' })).toHaveText('Minimum Ingredient Quantity')
})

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