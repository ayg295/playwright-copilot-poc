import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";

When('I click on update button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnUpdateButton();
});

When('I update job details:', async function ({ editJobDrawerPage }, dataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    await editJobDrawerPage.updateJobDetails(jobDetail);
  }
});

Then('I should see update button is {string}', async function ({ editJobDrawerPage }, enabledOrDisabled: string) {
  const isEnabledOrDisabled = await editJobDrawerPage.isUpdateButtonEnabledOrDisabled(enabledOrDisabled);
  expect(isEnabledOrDisabled).toBeTruthy();
});

Then('I should see job details auto-populated:', async function ({ editJobDrawerPage }, dataTable) {
  const expected = dataTable.hashes()[0];
  await editJobDrawerPage.validateEditJobAutoPopulatedValues(expected);
});

Then('I should see update and cancel button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.assertUpdateAndCancelButton();
});

When('I click on cancel button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnCancelButton();
});

When('I click on replace RO button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnReplaceROButton();
});

Then('I should see replace RO notification message {string}', async function ({ editJobDrawerPage }, notificationMessage: string) {
  const isNotificationMessageDisplayed = await editJobDrawerPage.isReplaceRONotificationMessageDisplayed(notificationMessage);
  expect(isNotificationMessageDisplayed).toBeTruthy();
});

Then('I should see replace RO warning message {string}', async function ({ editJobDrawerPage }, warningMessage: string) {
  const isWarningMessageDisplayed = await editJobDrawerPage.isReplaceROWarningMessageDisplayed(warningMessage);
  expect(isWarningMessageDisplayed).toBeTruthy();
});

When('I append extra digit {string} to the RO number', async function ({ page, editJobDrawerPage, actionHelper, workOrderContext }, extraDigit: string) {
  const roXpath = page.locator('//label[text()="RO Number"]/following-sibling::div/input');
  const currentValue = await actionHelper.getInputValue(roXpath);
  const updatedValue = currentValue + extraDigit;
  await actionHelper.type(roXpath, updatedValue);
  workOrderContext.updatedRO = updatedValue;
});

When('I click on order details close button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnOrderDetailsCloseButton();
});

Then('I should see review & merge warning as {string}', async function ({ editJobDrawerPage }, expectedRoExistReviewMergeText: string) {
  await editJobDrawerPage.assertROExistsReviewAndMergeMessage(expectedRoExistReviewMergeText);
});

When("I enter the saved RO number and select from dropdown option", async function ({ editJobDrawerPage }) {
  const ro = this.savedRoNumber;
  await editJobDrawerPage.selectRoFromDropdown(ro);
});

Then('I should see review & merge header as {string}', async function ({ editJobDrawerPage }, expectedReviewMergeHeaderText: string) {
  await editJobDrawerPage.assertReviewAndMergeRoHeaderText(expectedReviewMergeHeaderText);
});

Then('I should see review & merge detailed text as {string}', async function ({ editJobDrawerPage }, expectedReviewMergeDetailedText: string) {
  await editJobDrawerPage.assertReviewAndMergeDetailedText(expectedReviewMergeDetailedText);
});

When('I click on confirm button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnConfirmButton();
});

When('I click on merge cancel button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnMergeCancelButton();
});

When('I click on merge button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnMergeButton();
});

When('I click on entered RO checkbox', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnEnteredROCheckbox();
});

Then('I should see manual deleted job text as {string}', async function ({ editJobDrawerPage }, expectedManualDeletedJobText: string) {
  await editJobDrawerPage.assertManualJobDeletedAfterMergeText(expectedManualDeletedJobText);
});

Then("I should see these row headers for review and merge table", async function ({ editJobDrawerPage }, dataTable) {
  await editJobDrawerPage.assertReviewMergeRowHeaders(dataTable);
});

When('I click on review button', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.clickOnReviewButton();
});

Then('I should see only Asgn. painter field is enabled', async function ({ editJobDrawerPage }) {
  await editJobDrawerPage.assertEnabledOrDisabledWorkOrderFields();
});

When('I select assignee as {string}', async function ({ editJobDrawerPage }, asgnPainter: string) {
  await editJobDrawerPage.selectAsgnPainter(asgnPainter);
});
