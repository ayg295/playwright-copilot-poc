import { expect } from "@playwright/test";
import { Then, When, Given } from "../../../support/utils/fixtures";


Then('I should be on the Settings page', async function ({ settingsPage }) {
    await expect(settingsPage.timezoneInput).toBeVisible();
});

When('I click on the formula and batch tab', async function ({ settingsPage }) {
    await settingsPage.clickFormulaBatchTab();
});

Then('I should be viewing the formula and batch settings', async function ({ settingsPage }) {
    await expect(settingsPage.primaryUomInput).toBeVisible();
});

When('I set the {string} setting to {string}', async function ({ settingsPage }, uom_type, uom) {
    await settingsPage.setUom(uom_type, uom);
});

When('I click on the formula & batch tab', async function ({ settingsPage, page }) {
    await page.waitForLoadState('load');
    await settingsPage.formulaAndBatchTab.click();
});

Then('I should see application booths section', async function ({ settingsPage }) {
    await settingsPage.checkApplicationBoothsSection();
});

When('I click on add booth button in application booths section', async function ({ settingsPage }) {
    await settingsPage.addBoothButton.click();
});

Then('I see add application booths text in dialog with cancel, add buttons and booth name input field', async function ({ settingsPage }) {
    await expect(settingsPage.addApplicationBoothText).toBeVisible();
    await expect(settingsPage.addApplicationBoothsDialog).toBeVisible();
    await expect(settingsPage.cancelButton).toBeVisible();
    await expect(settingsPage.addButton).toBeVisible();
    await expect(settingsPage.addBoothInputField).toBeVisible();
});

When('I enter booth name as {string}', async function ({ settingsPage }, boothName: string) {
    await settingsPage.addBoothInputField.fill(boothName);
});

When('I click on add button in add application booths dialog', async function ({ settingsPage, page }) {
    await settingsPage.addButton.click();
    await page.waitForLoadState('load');
});

Then('I see {string} added in application booths list', async function ({ page }, boothName: string) {
    await expect(page.getByText(boothName)).toBeVisible();
});

Then('I make all application booths inactive', async function ({ settingsPage, page }) {
    await page.waitForTimeout(5000);
    await settingsPage.makeAllApplicationBoothsInactive();
});

Then('I make {int} application booths active', async function ({ settingsPage }, boothIndex: number) {
    await settingsPage.numberOfBoothsToActivate(boothIndex);
});

When('I {string} auto close batch', async function ({ settingsPage, page }, toggle: string) {
    const shouldEnable = toggle.toLowerCase() === "enable";
    const isChecked = await settingsPage.autoCloseBatchSwitch.first().isChecked();

    // Only click if current state doesn't match desired state
    if (shouldEnable !== isChecked) {
        await settingsPage.autoCloseBatchSwitch.first().click();
        await settingsPage.waitForFormulaBatchTab();
    }
    await page.waitForTimeout(1500);
    // Verify final state
    if (shouldEnable) {
        await expect(settingsPage.autoCloseBatchSwitch.first()).toBeChecked();
    } else {
        await expect(settingsPage.autoCloseBatchSwitch.first()).not.toBeChecked();
    }
})

Then('I should see auto close batch is {string}', async function ({ settingsPage }, status: string) {
    const isEnabled = status.toLowerCase() === "enabled";
    if (isEnabled) {
        await expect(settingsPage.autoCloseBatchSwitch.first()).toBeChecked();
    } else {
        await expect(settingsPage.autoCloseBatchSwitch.first()).not.toBeChecked();
    }
})

When('I {string} minimum ingredient quantity', async function ({ settingsPage, page }, toggle: string) {
    const shouldEnable = toggle.toLowerCase() === "enable";
    const isChecked = await settingsPage.minimumIngredientQuantitySwitch.isChecked();

    // Only click if current state doesn't match desired state
    if (shouldEnable !== isChecked) {
        await settingsPage.minimumIngredientQuantitySwitch.click();
        await settingsPage.waitForFormulaBatchTab();
    }
    await page.waitForTimeout(1500);
    // Verify final state
    if (shouldEnable) {
        await expect(settingsPage.minimumIngredientQuantitySwitch).toBeChecked();
    } else {
        await expect(settingsPage.minimumIngredientQuantitySwitch).not.toBeChecked();
    }
})

Then('I should see minimum ingredient quantity is {string}', async function ({ settingsPage }, status: string) {
    const isEnabled = status.toLowerCase() === "enabled";
    if (isEnabled) {
        await expect(settingsPage.minimumIngredientQuantitySwitch).toBeChecked();
    } else {
        await expect(settingsPage.minimumIngredientQuantitySwitch).not.toBeChecked();
    }
})

When('I change and verify the minimum ingredient quantity amount to be for {string}', async function ({ settingsPage }, amount: string) {
    await settingsPage.minimumIngredientQuantityInput.fill(amount);
    await settingsPage.minimumIngredientQuantityInput.blur();
    await settingsPage.waitForFormulaBatchTab();
    const actualAmount = await settingsPage.minimumIngredientQuantityInput.inputValue();
    expect(actualAmount).toBe(amount);
})

Then('minimum ingredient quantity field is disabled', async function ({ settingsPage }) {
    await expect(settingsPage.minimumIngredientQuantityInput).toBeDisabled();
})


Then('I should see minimum ingredient quantity alert {string}', async function ({ settingsPage }, message: string) {
    await settingsPage.minimumIngredientQuantityAlert.waitFor();
    await expect(settingsPage.minimumIngredientQuantityAlert).toHaveText(message);
})

Then('I should not see minimum ingredient quantity alert', async function ({ settingsPage }) {
    await expect(settingsPage.minimumIngredientQuantityAlert).not.toBeVisible({timeout: 10000});
})
