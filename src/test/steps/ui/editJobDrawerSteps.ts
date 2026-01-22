import { expect } from "playwright/test";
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