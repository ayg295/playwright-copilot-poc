import { expect } from "@playwright/test";
import { Then, When } from "../../../support/utils/fixtures";

When('I click the "Generate Report" button for VOC reports', async function ({ reportsPage }) {
  await reportsPage.vocGenerateReportsButton.click();
});

When('I click the "Generate Report" button for HAPs reports', async function ({ reportsPage }) {
  await reportsPage.hapsGenerateReportsButton.click();
});

When('I enter a VOC date range within 365 days', async function ({ reportsPage }) {
  await reportsPage.vocFromMonthDateField.fill('01');
  await reportsPage.vocFromDaysDateField.fill('01');
  await reportsPage.vocFromYearDateField.fill('2024');
  await reportsPage.vocToMonthDateField.fill('12');
  await reportsPage.vocToDaysDateField.fill('31');
  await reportsPage.vocToYearDateField.fill('2024');
});

When('I enter a VOC from date ', async function ({ reportsPage }, month: number, day:number, year:number) {
  await reportsPage.vocFromMonthDateField.fill(month.toString());
  await reportsPage.vocFromDaysDateField.fill(day.toString());
  await reportsPage.vocFromYearDateField.fill(year.toString());
});

When('I enter a VOC to date ', async function ({ reportsPage }, month: number, day:number, year:number) {
  await reportsPage.vocToMonthDateField.fill(month.toString());
  await reportsPage.vocToDaysDateField.fill(day.toString());
  await reportsPage.vocToYearDateField.fill(year.toString());
});

When('I enter a HAPs from date ', async function ({ reportsPage }, month: number, day:number, year:number) {
  await reportsPage.hapsFromMonthDateField.fill(month.toString());
  await reportsPage.hapsFromDaysDateField.fill(day.toString());
  await reportsPage.hapsFromYearDateField.fill(year.toString());
});

When('I enter a HAPs to date ', async function ({ reportsPage }, month: number, day:number, year:number) {
  await reportsPage.hapsToMonthDateField.fill(month.toString());
  await reportsPage.hapsToDaysDateField.fill(day.toString());
  await reportsPage.hapsToYearDateField.fill(year.toString());
});

When('I enter a HAPs date range within 365 days', async function ({ reportsPage }) {
  await reportsPage.hapsFromMonthDateField.fill('01');
  await reportsPage.hapsFromDaysDateField.fill('01');
  await reportsPage.hapsFromYearDateField.fill('2024');
  await reportsPage.hapsToMonthDateField.fill('12');
  await reportsPage.hapsToDaysDateField.fill('31');
  await reportsPage.hapsToYearDateField.fill('2024');
});

Then('I should be on the Reports page', async function ({ reportsPage, page }) {
  await expect(page).toHaveURL(/reports/);
  await expect(reportsPage.vocGenerateReportsButton).toBeVisible();
});

When('I enter a future date in the From field for VOC reports', async function ({ reportsPage }) {
  await reportsPage.vocFromMonthDateField.fill('12');
  await reportsPage.vocFromDaysDateField.fill('31');
  await reportsPage.vocFromYearDateField.fill('2099');
});

When('I enter a future date in the From field for HAPs reports', async function ({ reportsPage }) {
  await reportsPage.hapsFromMonthDateField.fill('12');
  await reportsPage.hapsFromDaysDateField.fill('31');
  await reportsPage.hapsFromYearDateField.fill('2099');
});

When('I enter a VOC date before the From Date field in the To Date field', async function ({ reportsPage }) {
  await reportsPage.vocFromMonthDateField.fill('12');
  await reportsPage.vocFromDaysDateField.fill('15');
  await reportsPage.vocFromYearDateField.fill('2024');
  await reportsPage.vocToMonthDateField.fill('12');
  await reportsPage.vocToDaysDateField.fill('14');
  await reportsPage.vocToYearDateField.fill('2024');
});

When('I enter a HAPs date before the From Date field in the To Date field', async function ({ reportsPage }) {
  await reportsPage.hapsFromMonthDateField.fill('12');
  await reportsPage.hapsFromDaysDateField.fill('15');
  await reportsPage.hapsFromYearDateField.fill('2024');
  await reportsPage.hapsToMonthDateField.fill('12');
  await reportsPage.hapsToDaysDateField.fill('14');
  await reportsPage.hapsToYearDateField.fill('2024');
});

When('I enter a VOC date range greater than 365 days', async function ({ reportsPage }) {
  await reportsPage.vocFromMonthDateField.fill('01');
  await reportsPage.vocFromDaysDateField.fill('01');
  await reportsPage.vocFromYearDateField.fill('2020');
  await reportsPage.vocToMonthDateField.fill('02');
  await reportsPage.vocToDaysDateField.fill('15');
  await reportsPage.vocToYearDateField.fill('2021');
});

When('I enter a HAPs date range greater than 365 days', async function ({ reportsPage }) {
  await reportsPage.hapsFromMonthDateField.fill('01');
  await reportsPage.hapsFromDaysDateField.fill('01');
  await reportsPage.hapsFromYearDateField.fill('2020');
  await reportsPage.hapsToMonthDateField.fill('02');
  await reportsPage.hapsToDaysDateField.fill('15');
  await reportsPage.hapsToYearDateField.fill('2021');
});

Then('I should see a "Reports cannot be generated for future dates" message', async function ({ reportsPage }) {
  await expect(reportsPage.futureDateErrorMessage).toBeVisible();
});

Then('I should see a "From date must be on or before to date" message', async function ({ reportsPage }) {
  await expect(reportsPage.fromDateAfterToDateErrorMessage).toBeVisible();
});

Then('I should see a "Please select a date range within one year" message', async function ({ reportsPage }) {
  await expect(reportsPage.dateRangeOverOneYearMessage).toBeVisible();
});

Then('I should see a Batch VOC From date field', async function ({ reportsPage }) {
  await expect(reportsPage.vocFromMonthDateField).toBeVisible();
  await expect(reportsPage.vocFromDaysDateField).toBeVisible();
  await expect(reportsPage.vocFromYearDateField).toBeVisible();
});

Then('I should see a Batch VOC To date field', async function ({ reportsPage }) {
  await expect(reportsPage.vocToMonthDateField).toBeVisible();
  await expect(reportsPage.vocToDaysDateField).toBeVisible();
  await expect(reportsPage.vocToYearDateField).toBeVisible();
});

Then('I should see a Batch HAPs From date field', async function ({ reportsPage }) {
  await expect(reportsPage.hapsFromMonthDateField).toBeVisible();
  await expect(reportsPage.hapsFromDaysDateField  ).toBeVisible();
  await expect(reportsPage.hapsFromYearDateField).toBeVisible();
});

Then('I should see a Batch HAPs To date field', async function ({ reportsPage }) {
  await expect(reportsPage.hapsToMonthDateField).toBeVisible();
  await expect(reportsPage.hapsToDaysDateField).toBeVisible();
  await expect(reportsPage.hapsToYearDateField).toBeVisible();
});