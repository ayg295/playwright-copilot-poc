import { When, Then } from "@cucumber/cucumber";
import { editJobDrawerPage, actionHelper } from "../../../support/commands/getPages";
import { expect } from "playwright/test";

When('I click on update button', async function () {
    await editJobDrawerPage.clickOnUpdateButton();
});

When('I update job details:', async function (dataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    await editJobDrawerPage.updateJobDetails(jobDetail);
  }
});

Then('I should see update button is {string}', async function (enabledOrDisabled:string) {
   const isEnabledOrDisabled = await editJobDrawerPage.isUpdateButtonEnabledOrDisabled(enabledOrDisabled);
   expect(isEnabledOrDisabled).toBeTruthy();
});

Then('I should see job details auto-populated:', async function (dataTable) {
  const expected = dataTable.hashes()[0];
  await editJobDrawerPage.validateEditJobAutoPopulatedValues(expected);
});

Then('I should see update and cancel button', async function () {
  await editJobDrawerPage.assertUpdateAndCancelButton();
});

When('I click on cancel button', async function () {
    await editJobDrawerPage.clickOnCancelButton();
});

When('I click on replace RO button', async function () {
    await editJobDrawerPage.clickOnReplaceROButton();
});

Then('I should see replace RO notification message {string}', async function (notificationMessage: string) {
  const isNotificationMessageDisplayed = await editJobDrawerPage.isReplaceRONotificationMessageDisplayed(notificationMessage);
  expect(isNotificationMessageDisplayed).toBeTruthy();
});

Then('I should see replace RO warning message {string}', async function (warningMessage: string) {
  const isWarningMessageDisplayed = await editJobDrawerPage.isReplaceROWarningMessageDisplayed(warningMessage);
  expect(isWarningMessageDisplayed).toBeTruthy();
});

When('I append extra digit {string} to the RO number', async function (extraDigit: string) {
  const roXpath = '//label[text()="RO Number"]/following-sibling::div/input';
  const currentValue = await actionHelper.getInputValueByLocator(roXpath);
  const updatedValue = currentValue + extraDigit;
  const roInputLocator = await actionHelper.getByLocator(roXpath);
  await roInputLocator.fill(updatedValue);
  this.updatedRO = updatedValue;
});

When('I click on order details close button', async function () {
  await editJobDrawerPage.clickOnOrderDetailsCloseButton();
});