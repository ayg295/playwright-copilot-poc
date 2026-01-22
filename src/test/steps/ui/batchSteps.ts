import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";
import createBatchPage from "../../pageObject/uiPage/createBatchPage";

Then('I click Mix Batch button', async function ({ createBatchPage }) {
  await createBatchPage.clickMakeBatch();
});

Then("I verify the success message as {string}", async function ({ createBatchPage }, msg: string) {
  await createBatchPage.verifyCloseBatchMSG(msg);
});


Then('I should see {string} Heading', async function ({ createBatchPage }, msg: string) {
  if (msg === 'Create Batch Amount') {
    await createBatchPage.verifyMixBatchText(msg);
  } else if (msg === 'Mix History') {
    await createBatchPage.verifyMixHistoryText(msg);
  }
});

Then('I validate {string} field to be {string} on create batch', async function ({ createBatchPage }, fields: string, exp_text) {
  //TO-DO
  // can be used for individual field validation This method uses Locator.
  //example: 'formulaName', 'BARCELONA RED MET.'
  await createBatchPage.verifyMixBatchFields(fields, exp_text);
});

When('I click on Cody Painter user icon on right corner side', async function ({ createBatchPage }) {
  await createBatchPage.selectCodyPainterUserMenu();
});

Then('I should see user menu options are My Profile, Support, Language, Logout', async function ({ createBatchPage }) {
  await createBatchPage.verifyUserMenuOptions();
});

Then('I add Total Amount to Mix {int}', async function ({ createBatchPage }, int: number) {
  await createBatchPage.addTotalAmountToMix(int);
});

Then('I make batch of {int} and {string}', async function ({ createBatchPage }, int: number, uom: string) {
  await createBatchPage.addTotalAmountToMix(int);
  await createBatchPage.selectUOM(uom);
  await createBatchPage.clickMakeBatch();
});

Then('I select UOM as {string}', async function ({ createBatchPage }, uom: string) {
  await createBatchPage.selectUOM(uom);
});

Then('I should see {string} for the formula {string}', async function ({ createBatchPage }, status: string, ufn: string) {
  await createBatchPage.verifyCompletedMix(status, ufn);
});

Then('I save the batch id', async function ({ createBatchPage }) {
  await createBatchPage.saveBatchId();
});

Then('I should be seeing the following formula details on Create Batch page', async function ({ page, createBatchPage, actionHelper, assertHelper }, data) {
  //use to validate formula fields on create batch page based on Role and using for datatable
  await actionHelper.waitforLoadPage();
  const expectedDetails = data.hashes();
  for (const detail of expectedDetails) {
    //below method uses Role
    // Assuming the key is 'details', adjust if your key is different
    await assertHelper.toHaveText(page.getByRole('heading', { name: detail.details }), detail.details);
  }
});

When('I choose {string} from user menu', async function ({ createBatchPage }, s: string) {
  await createBatchPage.clickLogout();
});

When('I choose Mix History from the sidebar', async function ({ createBatchPage }) {
  await createBatchPage.clickMixHistory();
});

When('I click on Mix A Batch button', async function ({ createBatchPage }) {
  await createBatchPage.clickMixABatch();
});

When('I click Actions on {string} complete batch', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickActionsByBatchNumber(batch_number);
});

Then('I should be seeing following options on Batch page', async function ({ page, assertHelper, actionHelper }, data: DataTable) {
  const expectedOptions = data.hashes();
  for (const option of expectedOptions) {
    await assertHelper.toBeVisible(page.getByRole('menuitem', { name: option.Options }));
  }
  await actionHelper.pressKeyboard("Escape");

});

When('I click on mix more on {string} complete batch', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickMixMoreByBatchNumber(batch_number);
});

Then('I am navigated to the create batch page with the formula populated with mix ratio {string}', async function ({ actionHelper, assertHelper, createBatchPage }, mixRatio: string) {
  await actionHelper.customWait(5);
  await assertHelper.toContainURL('batch/create');
  console.log('URL contains batch/create');
  const mixRatioValue = await createBatchPage.verifyMixBatchInputFields('mixRatioInput');
  expect(mixRatioValue).toBe(mixRatio);
});

Then('I am navigated to the create batch page with the formula populated with mix ratio {string} and RO {string}', async function ({ actionHelper, assertHelper, createBatchPage }, mixRatio: string, expectedRO: string) {
  await actionHelper.customWait(5);
  // TO DO- API calls are not fully implemented -once process API works we can use below statement
  // await actionHelper.waitForBffResponse("batch/create",'POST',200,1000); 
  await assertHelper.toContainURL('batch/create');
  await assertHelper.toContainURL(expectedRO);
  const mixRatioValue = await createBatchPage.verifyMixBatchInputFields('mixRatioInput');
  expect(mixRatioValue).toBe(mixRatio);
});

Then('I should be seeing following buttons on Batch page', async function ({ assertHelper, page }, data: DataTable) {
  const expectedButtons = data.hashes()
  for (const buttonText of expectedButtons) {
    await assertHelper.toBeVisible(page.getByRole('button', { name: buttonText.Buttons }));
  }
});

When('I click on mix batch on {string} open batches', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickMixBatchByBatchNumber(batch_number);
});

When('I click on edit batch details on {string} open batches', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickEditBatchDetailsByBatchNumber(batch_number);
});

When('I click on Split Batch button', async function ({ createBatchPage }) {
  await createBatchPage.clickSplitBatch();
});

Then('I should see {string} modal with following buttons', async function ({ assertHelper, page }, modalTitle: string, data: DataTable) {
  const expectedButtons = data.hashes();
  for (const buttonText of expectedButtons) {
    await assertHelper.toBeVisible(page.getByRole('button', { name: buttonText.Buttons }));
  }
  const modalTitleLocator = page.locator(`//h2[normalize-space()="${modalTitle}"]`);
  await assertHelper.toBeVisible(modalTitleLocator);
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
  expect(selectedBooth).toBe('1'); // Right now only one booth '1' is active in test data
});

Then('the application booth field editable', async function ({ createBatchPage }) {
  await createBatchPage.verifyApplicationBoothFieldEditable();
});

Then('the application booth field is blank and editable', async function ({ createBatchPage }) {
  await createBatchPage.verifyApplicationBoothFieldEditable();
  const selectedBooth = await createBatchPage.getSelectedApplicationBooth();
  expect(selectedBooth).toBe('');
});

When('I select application booth as {string}', async function ({ createBatchPage }, boothName: string) {
  await createBatchPage.selectApplicationBooth(boothName);
});

Then('I see multiple booths', async function ({ createBatchPage }) {
  const boothCount = await createBatchPage.getApplicationBoothCount();
  expect(boothCount).toBeGreaterThan(1);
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

When('I click View Batch Details on {string} complete batch', async function ({ createBatchPage }, batch_number: string) {
  await createBatchPage.clickViewBatchDetailsByBatchNumber(batch_number);
});
