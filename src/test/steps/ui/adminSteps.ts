import { DataTable } from "playwright-bdd";
import { Then, When } from "../../../support/utils/fixtures";


Then('I should be seeing following qualities in the table', async function ({ adminPage }, data: DataTable) {
  await adminPage.validateQualityTableRow(data);
  this.previousFirstQualityCode = await adminPage.getFirstQualityCodeValue();
})

Then('it should go to the next page and pagination should work with {int} rows per page', async function ({ adminPage }, expectedPageSize: number) {
  if (!this.previousFirstQualityCode) {
    throw new Error('previousFirstQualityCode must be set by the previous step');
  }
  await adminPage.validateNextPageNavigationAndPagination(this.previousFirstQualityCode, expectedPageSize);
})

When('I select {string} on qualities filter', async function ({ adminPage }, filterOption: string) {
  await adminPage.selectQualitiesFilterOption(filterOption);
})

Then('I should see only {string} qualities with status column {string}', async function ({ adminPage }, _qualityType: string, expectedStatus: string) {
  await adminPage.validateOnlyExpectedStatusIsVisible(expectedStatus);
})

Then('by default qualities filter should show {string} and display both active and inactive qualities', async function ({ adminPage }, _defaultFilter: string) {
  await adminPage.validateDefaultShowAllDisplaysActiveAndInactive();
})



