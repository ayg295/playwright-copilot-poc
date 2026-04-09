import { expect } from "@playwright/test";
import { When, Then} from "../../../support/utils/fixtures";


When('I fill in the actual amounts with the target amounts', async function ({ createBatchPage }) {
  await createBatchPage.fillActualAmountsWithTargetAmounts();
})

When('I enter a value {int}% lower than the target amount in the first actuals field', async function ({ page, mixBatchPage }, percent: number) {
  const target = parseFloat((await page.locator('tbody tr:first-child td:nth-child(3)').innerText()).match(/\d+(?:\.\d+)?/)![0]);
  await mixBatchPage.actualsField.first().fill((target * (1 - percent / 100)).toFixed(2));
})

When('I enter a value {int}% higher than the target amount in the first actuals field', async function ({ page, mixBatchPage }, percent: number) {
  const target = parseFloat((await page.locator('tbody tr:first-child td:nth-child(3)').innerText()).match(/\d+(?:\.\d+)?/)![0]);
  await mixBatchPage.actualsField.first().fill((target * (1 + percent / 100)).toFixed(2));
})

Then('I should see the Actual Total update to reflect the new value', async function ({ mixBatchPage }) {
  await mixBatchPage.verifyActualTotalIncludesEnteredActuals();
})

Then('I select application booth {string}', async function ({ page, mixBatchPage }, booth: string) {
  await mixBatchPage.selectApplicationBooth.click()
  await page.getByRole('option', { name: booth, exact: true }).click();
})

Then('I should see a Record Actuals typography heading', async function ({ mixBatchPage }) {
  await expect(mixBatchPage.recordActualsHeading).toBeVisible();
})

Then('I should see the Ingredients Out of Range modal', async function ({ page }) {
  await expect(page.getByRole('heading', { name: /Ingredients Out of Range/i })).toBeVisible();
})

When('I enter a non-numeric value {string} in the first actuals field', async function ({ mixBatchPage }, value: string) {
  await mixBatchPage.actualsField.first().fill(value);
})

Then('those characters should not be accepted in the actuals field', async function ({ mixBatchPage }) {
  await expect(mixBatchPage.actualsField.first()).toHaveValue('');
})

When('I enter 0 in the first actuals field', async function ({ mixBatchPage}) {
  await mixBatchPage.actualsField.first().fill('0');
})

When('I enter a blank value in the first actuals field', async function ({ mixBatchPage}) {
  await mixBatchPage.actualsField.first().fill('');
})

Then('I should see an alert message {string}', async function ({ page }, message: string) {
  await expect(page.getByRole('alert').filter({ hasText: message })).toBeVisible();
})

Then('the {string} button should be disabled', async function ({ page }, button: string) {
  await expect(page.getByRole('button', { name: new RegExp(button, 'i') })).toBeDisabled();
})

Then('the {string} text field should not be visible', async function ({ mixBatchPage }, fieldName: string) {
  if (/^actual amount$/i.test(fieldName)) {
    await expect(mixBatchPage.getActualAmountField()).not.toBeVisible();
    return;
  }

  throw new Error(`No text field locator is defined for "${fieldName}".`);
})

When('I enter all zero values in the actuals fields', async function ({ mixBatchPage }) {
  const count = await mixBatchPage.actualsField.count();
  for (let index = 0; index < count; index++) {
    await mixBatchPage.actualsField.nth(index).fill('0');
  }
})

Then('the actual total should be zero', async function ({ mixBatchPage }) {
  await expect.poll(async () => await mixBatchPage.getActualTotalNumericValue()).toBeCloseTo(0, 2);
})

Then('I should be navigated back to the Mix History page', async function ({ page, mixHistoryPage }) {
  await expect(page).toHaveURL(/mix-history/i);
  await expect(mixHistoryPage.mixHistoryHeading).toBeVisible();
})
