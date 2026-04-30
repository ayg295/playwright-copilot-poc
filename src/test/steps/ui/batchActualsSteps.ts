import { expect } from "@playwright/test";
import { When, Then } from "../../../support/utils/fixtures";

// ============================================================================
// ACTUALS INPUT
// ============================================================================

When('I fill in the actual amounts with the target amounts', async function ({ createBatchPage }) {
  await createBatchPage.fillActualAmountsWithTargetAmounts();
})

When('I enter a value {int}% {word} than the target amount in the first actuals field', async function ({ page, mixBatchPage }, percent: number, direction: 'lower' | 'higher') {
  const target = parseFloat((await page.locator('tbody tr:first-child td:nth-child(3)').innerText()).match(/\d+(?:\.\d+)?/)![0]);
  if (direction !== 'higher' && direction !== 'lower') throw new Error('Use "higher" or "lower"');
  const multiplier = direction === 'lower' ? (1 - percent / 100) : (1 + percent / 100);
  await mixBatchPage.actualsField.first().fill((target * multiplier).toFixed(2));
})

When('I enter a non-numeric value {string} in the first actuals field', async function ({ mixBatchPage }, value: string) {
  await mixBatchPage.actualsField.first().fill(value);
})

When('I enter 0 in the first actuals field', async function ({ mixBatchPage }) {
  await mixBatchPage.actualsField.first().fill('0');
})

When('I enter a blank value in the first actuals field', async function ({ mixBatchPage }) {
  await mixBatchPage.actualsField.first().fill('');
})

When('I enter all zero values in the actuals fields', async function ({ mixBatchPage }) {
  const count = await mixBatchPage.actualsField.count();
  for (let index = 0; index < count; index++) {
    await mixBatchPage.actualsField.nth(index).fill('0');
  }
})

// ============================================================================
// ACTUALS VALIDATION
// ============================================================================

Then('I should see the Actual Total update to reflect the new value', async function ({ mixBatchPage }) {
  await mixBatchPage.verifyActualTotalIncludesEnteredActuals();
})

Then('those characters should not be accepted in the actuals field', async function ({ mixBatchPage }) {
  await expect(mixBatchPage.actualsField.first()).toHaveValue('');
})

Then('the actual amount text field should not be visible', async function ({ mixBatchPage }) {
  await expect(mixBatchPage.actualAmountField).not.toBeVisible();
})

Then('the actual total should be zero', async function ({ mixBatchPage }) {
  await expect.poll(async () => await mixBatchPage.getActualTotalNumericValue()).toBeCloseTo(0, 2);
})

// ============================================================================
// HEADINGS & MODALS
// ============================================================================

Then('I should see a Record Actuals typography heading', async function ({ mixBatchPage }) {
  await expect(mixBatchPage.recordActualsHeading).toBeVisible();
})

Then('I should see the Ingredients Out of Range modal', async function ({ page }) {
  await expect(page.getByRole('heading', { name: /Ingredients Out of Range/i })).toBeVisible();
})

// ============================================================================
// NAVIGATION
// ============================================================================

Then('I should be navigated back to the Mix History page', async function ({ page, mixHistoryPage }) {
  await expect(page).toHaveURL(/mix-history/i);
  await expect(mixHistoryPage.mixHistoryHeading).toBeVisible();
})
