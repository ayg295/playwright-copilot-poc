import { When, Then } from "@cucumber/cucumber";
import { newJobDrawerPage } from "../../../support/commands/getPages";
import { expect } from "playwright/test";

When('I click on add new job submit button', async function () {
    await newJobDrawerPage.clickOnAddNewJobSubmitButton();
});

When('I click on add new job close button', async function () {
    await newJobDrawerPage.clickOnAddNewJobCloseButton();
});

When('I enter new job details:', async function (dataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    if (typeof jobDetail['RONumber'] === 'string' && 
        jobDetail['RONumber'].trim().startsWith('<') && 
        jobDetail['RONumber'].trim().endsWith('>')) {
      const generatedRONumber = Math.floor(10000 + Math.random() * 90000).toString();
      jobDetail['RONumber'] = generatedRONumber;
      this.roNumber = generatedRONumber;
    } else {
      this.roNumber = jobDetail['RONumber'];
    }
    await newJobDrawerPage.fillJobDetails(jobDetail);
  }
});

Then('I should see {string} header', async function (expectedHeaderText) {
   await newJobDrawerPage.verifyAddNewJobHeaderText(expectedHeaderText);
});

Then('I should see warnings for RONumber {string}', async function (roNumber_warning: string) {
   await newJobDrawerPage.assertRONumberWarningMessage(roNumber_warning);
});

Then('I should see warnings for year {string}', async function (year_warning: string) {
   await newJobDrawerPage.assertYearWarningMessage(year_warning);
});

Then('I should see add new job submit button is {string}', async function (enabledOrDisabled:string) {
   const isEnabledOrDisabled = await newJobDrawerPage.isAddNewJobSubmitButtonEnabledOrDisabled(enabledOrDisabled);
   expect(isEnabledOrDisabled).toBeTruthy();
});

Then('I {string} see RO already exists warning {string}', async function (shouldOrShouldNot: string, roExist_warning: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const presentOrNot = await newJobDrawerPage.isRoAlreadyExistsErrorMessagePresent(roExist_warning);

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot).toBeFalsy();
  }
});

When('I enter the same RO number again', async function () {
  await newJobDrawerPage.enterRONumber(this.roNumber);
});

When('I enter a substring of the RO number', async function () {
  const substring = this.roNumber.substring(0, 4);
  await newJobDrawerPage.enterRONumber(substring);
});

When('I enter a superstring of the RO number', async function () {
  const superstring = this.roNumber + '7';
  await newJobDrawerPage.enterRONumber(superstring);
});