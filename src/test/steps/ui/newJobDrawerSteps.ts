import { When, Then } from "@cucumber/cucumber";
import { jobDrawerBasePage, newJobDrawerPage } from "../../../support/commands/getPages";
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

Then('I should see VIN, Paint hrs and delivery date field added to the drawer', async function () {
  const isDateBoxVisible = await newJobDrawerPage.isDeliveryDateTextboxVisible();
  const isPaintHrsBoxVisible = await newJobDrawerPage.isPaintHoursTextboxVisible();
  const isVinBoxVisible = await newJobDrawerPage.isVINTextboxVisible();

  expect(isDateBoxVisible).toBeTruthy();
  expect(isPaintHrsBoxVisible).toBeTruthy();
  expect(isVinBoxVisible).toBeTruthy();
});

Then('RO Number field should have the required attribute', async function () {
  await newJobDrawerPage.verifyROAsMandatoryField();
});

When('I enter any random RO number {string}', async function (randomRONumber: string) {
  await newJobDrawerPage.enterRONumber(randomRONumber);
});

When('I enter paint hours {string}', async function (paintHrs: string) {
  await jobDrawerBasePage.enterPaintHrs(paintHrs);
});

Then('I {string} see the {string} warning message {string}', async function (shouldOrShouldNot: string, warningType: string, warningMessage: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  let presentOrNot: boolean;

  switch (warningType.toLowerCase()) {
    case 'paint hours':
      presentOrNot = await newJobDrawerPage.isPaintHoursWarningMessagePresent(warningMessage);
      break;
    case 'delivery date':
      presentOrNot = await newJobDrawerPage.isDeliveryDateWarningMessagePresent(warningMessage);
      break;
    case 'vin':
      presentOrNot = await newJobDrawerPage.isVinWarningMessagePresent(warningMessage);
      break;
    case 'year':
      presentOrNot = await newJobDrawerPage.isYearWarningMessagePresent(warningMessage);
      break;  
    default:
      throw new Error(`Unknown warning type: ${warningType}`);
  }

  if (shouldOrShouldNot === 'should') {
    expect(presentOrNot).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect(presentOrNot).toBeFalsy();
  } else {
    throw new Error(`Unknown expectation: ${shouldOrShouldNot}`);
  }
});

When('I enter delivery date {string}', async function (deliveryDate: string) {
  await jobDrawerBasePage.enterDeliveryDate(deliveryDate);
});

When('I enter VIN {string}', async function (vin: string) {
  await jobDrawerBasePage.enterVIN(vin);
});

When('I enter year {string}', async function (year: string) {
  await jobDrawerBasePage.enterYear(year);
});

Then('I start typing {string} alphabet in the Make field and should get dropdown options:', async function (characters, dataTable) {
  const expectedOptions = dataTable.raw().slice(1).map(row => row[0].trim());
  await newJobDrawerPage.verifyMakeDropdownList(characters, expectedOptions);
});

When('I type {string} in the Make field', async function (input) {
  await newJobDrawerPage.enterMakeText(input);
});

When('I type {string} in the Make field and select from dropdown option', async function (input) {
  await newJobDrawerPage.selectMakeByTypingAndChooseFromDropdown(input);
});

When('I select first option in the model field', async function () {
  await newJobDrawerPage.selectTopModelFromDropdown();
});

Then('The Model selection should be reset', async function () {
  await newJobDrawerPage.expectModelFieldToBeReset();
});

Then('I should see {string} field as {string}', async function (makeOrModel, expectedMakeOrModelValue) {
  await newJobDrawerPage.assertMakeOrModelValue(makeOrModel, expectedMakeOrModelValue);
});

When('I save the selected model value', async function () {
  this.savedModelValue = await newJobDrawerPage.getModelValueAndSave();
});

Then('The previous model value should not be present in the Model options', async function () {
  await newJobDrawerPage.assertModelOptionDoesNotContain(this.savedModelValue);
});

When('I click on close drawer button', async function () {
  await newJobDrawerPage.clickOnCloseDrawerButton();
});