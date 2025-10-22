import { When, Then } from "@cucumber/cucumber";
import { editJobDrawerPage } from "../../../support/commands/getPages";
import { expect } from "playwright/test";

When('I click on update button', async function () {
    await editJobDrawerPage.clickOnUpdateButton();
});

Then('I should see start button', async function () {
    const isStartButtonVisible = await editJobDrawerPage.isStartButtonVisible();
    expect(isStartButtonVisible).toBeTruthy();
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

Then('Delivery Date should default to current date plus 7 days', async function () {
  await editJobDrawerPage.assertDeliveryDateIsCurrentPlusSevenDays();
});

When('I store the Delivery Date as baseline', async function () {
  this.deliveryDateBaseline = await editJobDrawerPage.getDeliveryDateInputValue();
});

Then('Delivery Date should not change from baseline', async function () {
  await editJobDrawerPage.assertDeliveryDateEquals(this.deliveryDateBaseline);
});