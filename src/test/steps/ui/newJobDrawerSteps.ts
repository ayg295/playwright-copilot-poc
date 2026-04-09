import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";

When('I click on add new job submit button', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.clickOnAddNewJobSubmitButton();
});

When('I click on add new job close button', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.clickOnAddNewJobCloseButton();
});

When('I enter new job details:', async function ({ newJobDrawerPage, workOrderContext }, dataTable) {
  const jobDetails = dataTable.hashes();

  for (const jobDetail of jobDetails) {
    if (typeof jobDetail['RONumber'] === 'string' &&
      jobDetail['RONumber'].trim().startsWith('<') &&
      jobDetail['RONumber'].trim().endsWith('>')) {
      const generatedRONumber = Math.floor(10000 + Math.random() * 90000).toString();
      jobDetail['RONumber'] = generatedRONumber;
      workOrderContext.roNumber = generatedRONumber;
    } else {
      workOrderContext.roNumber = jobDetail['RONumber'];
    }
    await newJobDrawerPage.fillJobDetails(jobDetail);
  }
});

Then('I should see {string} header', async function ({ newJobDrawerPage }, expectedHeaderText) {
  await newJobDrawerPage.verifyAddNewJobHeaderText(expectedHeaderText);
});

Then('I should see warnings for RONumber {string}', async function ({ newJobDrawerPage }, roNumberWarning: string) {
  await newJobDrawerPage.assertRONumberWarningMessage(roNumberWarning);
});

Then('I should see warnings for year {string}', async function ({ newJobDrawerPage }, yearWarning: string) {
  await newJobDrawerPage.assertYearWarningMessage(yearWarning);
});

Then('I should see add new job submit button is {string}', async function ({ newJobDrawerPage }, enabledOrDisabled: string) {
  const isEnabledOrDisabled = await newJobDrawerPage.isAddNewJobSubmitButtonEnabledOrDisabled(enabledOrDisabled);
  expect.soft(isEnabledOrDisabled).toBeTruthy();
});

Then('I {string} see RO already exists warning {string}', async function ({ newJobDrawerPage }, shouldOrShouldNot: string, roExistWarning: string) {
  shouldOrShouldNot = shouldOrShouldNot.toLowerCase();
  const presentOrNot = await newJobDrawerPage.isRoAlreadyExistsErrorMessagePresent(roExistWarning);

  if (shouldOrShouldNot === 'should') {
    expect.soft(presentOrNot).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot).toBeFalsy();
  } else {
    throw new Error(`Invalid expectation "${shouldOrShouldNot}". Expected "should" or "should not".`);
  }
});

When('I enter the same RO number again', async function ({ newJobDrawerPage, workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  await newJobDrawerPage.enterRONumber(workOrderContext.roNumber);
});

When('I enter a substring of the RO number', async function ({ newJobDrawerPage, workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  const substring = workOrderContext.roNumber.substring(0, 4);
  await newJobDrawerPage.enterRONumber(substring);
});

When('I enter a superstring of the RO number', async function ({ newJobDrawerPage, workOrderContext }) {
  if (!workOrderContext.roNumber) {
    throw new Error('roNumber must be set by a previous step');
  }
  const superstring = workOrderContext.roNumber + '7';
  await newJobDrawerPage.enterRONumber(superstring);
});

Then('I should see VIN, Paint hrs and delivery date field added to the drawer', async function ({ newJobDrawerPage }) {
  const isDateBoxVisible = await newJobDrawerPage.isDeliveryDateTextboxVisible();
  const isPaintHrsBoxVisible = await newJobDrawerPage.isPaintHoursTextboxVisible();
  const isVinBoxVisible = await newJobDrawerPage.isVINTextboxVisible();

  expect.soft(isDateBoxVisible).toBeTruthy();
  expect.soft(isPaintHrsBoxVisible).toBeTruthy();
  expect.soft(isVinBoxVisible).toBeTruthy();
});

Then('RO Number field should have the required attribute', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.verifyROAsMandatoryField();
});

When('I enter any random RO number {string}', async function ({ newJobDrawerPage }, randomRONumber: string) {
  await newJobDrawerPage.enterRONumber(randomRONumber);
});

When('I enter paint hours {string}', async function ({ jobDrawerBasePage }, paintHrs: string) {
  await jobDrawerBasePage.enterPaintHrs(paintHrs);
});

Then('I {string} see the {string} warning message {string}', async function ({ newJobDrawerPage }, shouldOrShouldNot: string, warningType: string, warningMessage: string) {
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
    expect.soft(presentOrNot).toBeTruthy();
  } else if (shouldOrShouldNot === 'should not') {
    expect.soft(presentOrNot).toBeFalsy();
  } else {
    throw new Error(`Unknown expectation: ${shouldOrShouldNot}`);
  }
});

When('I enter delivery date {string}', async function ({ jobDrawerBasePage }, deliveryDate: string) {
  await jobDrawerBasePage.enterDeliveryDate(deliveryDate);
});

When('I enter VIN {string}', async function ({ jobDrawerBasePage }, vin: string) {
  await jobDrawerBasePage.enterVIN(vin);
});

When('I enter year {string}', async function ({ jobDrawerBasePage }, year: string) {
  await jobDrawerBasePage.enterYear(year);
});

Then('I start typing {string} alphabet in the Make field and should get dropdown options:', async function ({ newJobDrawerPage }, characters, dataTable) {
  const expectedOptions = dataTable.raw().slice(1).map((row: string[]) => row[0].trim());
  await newJobDrawerPage.verifyMakeDropdownList(characters, expectedOptions);
});

When('I type {string} in the Make field', async function ({ newJobDrawerPage }, input) {
  await newJobDrawerPage.enterMakeText(input);
});

When('I type {string} in the Make field and select from dropdown option', async function ({ newJobDrawerPage }, input) {
  await newJobDrawerPage.selectMakeByTypingAndChooseFromDropdown(input);
});

When('I select first option in the model field', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.selectTopModelFromDropdown();
});

Then('The Model selection should be reset', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.expectModelFieldToBeReset();
});

Then('I should see {string} field as {string}', async function ({ newJobDrawerPage }, makeOrModel, expectedMakeOrModelValue) {
  await newJobDrawerPage.assertMakeOrModelValue(makeOrModel, expectedMakeOrModelValue);
});

When('I save the selected model value', async function ({ newJobDrawerPage }) {
  this.savedModelValue = await newJobDrawerPage.getModelValueAndSave();
});

Then('The previous model value should not be present in the Model options', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.assertModelOptionDoesNotContain(this.savedModelValue);
});

When('I click on close drawer button', async function ({ newJobDrawerPage }) {
  await newJobDrawerPage.clickOnCloseDrawerButton();
});

When("I type saved model value in {string} in the Model field", async function ({ newJobDrawerPage }, caseType: string) {
  expect(this.savedModelValue, "savedModelValue not set").toBeTruthy();
  await newJobDrawerPage.typeSavedModelValueInCase(String(this.savedModelValue), caseType);
});

Then("I should get dropdown options containing saved model value", async function ({ newJobDrawerPage }) {
  expect(this.savedModelValue, "savedModelValue not set").toBeTruthy();
  await newJobDrawerPage.assertModelDropdownContainsValue(String(this.savedModelValue));
});