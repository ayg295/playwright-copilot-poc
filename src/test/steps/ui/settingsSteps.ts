import { expect } from "@playwright/test";
import { Then, When, Given } from "../../../support/utils/fixtures";
import { DataTable } from "playwright-bdd";

Then('I should be on the Settings page', async function ({ settingsPage }) {
    await expect(settingsPage.timezoneInput).toBeVisible();
});

When('I click on the formula and batch tab', async function ({ settingsPage }) {
    await settingsPage.clickFormulaBatchTab();
});

Then('I should be viewing the formula and batch settings', async function ({ settingsPage }) {
    await expect(settingsPage.primaryInput).toBeVisible();
});

Then('I should see application booths section', async function ({ settingsPage }) {
    await expect(settingsPage.applicationBoothsSection).toBeVisible();
});

When('I click on add booth button in application booths section', async function ({ settingsPage }) {
    await settingsPage.addBoothButton.click();
});

Then('I see add application booths text in dialog with cancel, add buttons and booth name input field', async function ({ settingsPage }) {
    await expect(settingsPage.addApplicationBoothsDialogHeading).toBeVisible();
    await expect(settingsPage.addApplicationBoothsDialog).toBeVisible();
    await expect(settingsPage.cancelButton).toBeVisible();
    await expect(settingsPage.addButton).toBeVisible();
    await expect(settingsPage.addBoothInputField).toBeVisible();
});

When('I enter booth name as {string}', async function ({ settingsPage }, boothName: string) {
    await settingsPage.addBoothInputField.fill(boothName);
});

When('I click on add button in add application booths dialog', async function ({ settingsPage }) {
    await settingsPage.addButton.click();
    await expect(settingsPage.addApplicationBoothsDialog).toBeHidden();
});

Then('I see {string} added in application booths list', async function ({ page }, boothName: string) {
    await expect(page.getByText(boothName, { exact: true })).toBeVisible();
});

When('I make all application booths inactive', async function ({ settingsPage }) {
    await settingsPage.deactivateApplicationBooths();
});

Then('I make {int} application booths active', async function ({ settingsPage }, boothsToActivate: number) {
    await settingsPage.activateApplicationBooths(boothsToActivate);
});

When('I {string} auto close batch', async function ({ settingsPage }, toggle: string) {
    await settingsPage.toggleAutoCloseBatch(toggle.toLowerCase() === "enable");
});

Then('I should see auto close batch is {string}', async function ({ settingsPage }, status: string) {
    await settingsPage.verifyAutoCloseBatchState(status.toLowerCase() === "enabled");
});

When('I {string} minimum ingredient quantity', async function ({ settingsPage }, toggle: string) {
    await settingsPage.toggleMinimumIngredientQuantity(toggle.toLowerCase() === "enable");
});

Then('I should see minimum ingredient quantity is {string}', async function ({ settingsPage }, status: string) {
    await settingsPage.verifyMinimumIngredientQuantityState(status.toLowerCase() === "enabled");
});

When('I make all application booths active', async function ({ settingsPage }) {
    await settingsPage.activateApplicationBooths();
});

When('I change and verify the minimum ingredient quantity amount to be for {string}', async function ({ settingsPage }, amount: string) {
    await settingsPage.minimumIngredientQuantityInput.fill(amount);
    await settingsPage.minimumIngredientQuantityInput.blur();
    await settingsPage.waitForFormulaBatchTab();
    await expect(settingsPage.minimumIngredientQuantityInput).toHaveValue(amount);
});

Then('minimum ingredient quantity field is disabled', async function ({ settingsPage }) {
    await expect(settingsPage.minimumIngredientQuantityInput).toBeDisabled();
});

Then('I should see minimum ingredient quantity alert {string}', async function ({ settingsPage }, message: string) {
    await expect(settingsPage.minimumIngredientQuantityAlert).toBeVisible();
    await expect(settingsPage.minimumIngredientQuantityAlert).toHaveText(message);
});

Then('I should not see minimum ingredient quantity alert', async function ({ settingsPage }) {
    await expect(settingsPage.minimumIngredientQuantityAlert).not.toBeVisible({ timeout: 10000 });
});

type DropdownType = 'primary' | 'secondary' | 'batch' | 'timezone';

const DROPDOWN_TYPE_MAP = {
    'Primary UOM': 'primary',
    'Secondary UOM': 'secondary',
    'Batch UOM': 'batch',
    'Timezone': 'timezone'
} as const satisfies Record<string, DropdownType>;

type DropdownKey = keyof typeof DROPDOWN_TYPE_MAP;

Then('I should be seeing following {string} on settings', async function ({ settingsPage }, item: string, data: DataTable) {
    if (!(item in DROPDOWN_TYPE_MAP)) throw new Error(`Unknown item type='${item}'`);
    const dropdownType = DROPDOWN_TYPE_MAP[item as DropdownKey];
    const expectedOptions = data.hashes().map((row: { Header: string }) => row.Header.trim());
    await settingsPage.verifyDropdownOptions(dropdownType, expectedOptions);
});

Then('I select {string} for {string} on settings page', async function ({ settingsPage }, value: string, item: string) {
    if (!(item in DROPDOWN_TYPE_MAP)) throw new Error(`Unknown item type='${item}'`);
    const dropdownType = DROPDOWN_TYPE_MAP[item as DropdownKey];
    await settingsPage.selectDropdownValue(dropdownType, value);
});

Then('I should not see {string} in application booths list', async function ({ settingsPage }, booth: string) {
  await expect(settingsPage.boothRow(booth)).not.toBeVisible();
});

When('I delete {string} from application booths list', async function ({ settingsPage }, booth: string) {
    await settingsPage.deleteBoothByName(booth);
});