import { Then, When, Given } from "../../../support/utils/fixtures";


Then('I should be on the Settings page', async function ({ assertHelper, settingsPage }) {
    await assertHelper.toBeVisible((settingsPage.getElements()).timezoneInput);
});

When('I click on the formula and batch tab', async function ({ settingsPage }) {
    await settingsPage.clickFormulaBatchTab();
});

Then('I should be viewing the formula and batch settings', async function ({ assertHelper, settingsPage }) {
    await assertHelper.toBeVisible((settingsPage.getElements()).primaryUomInput);
});

When('I set the {string} setting to {string}', async function ({ settingsPage }, uom_type, uom) {
    await settingsPage.setUom(uom_type, uom);
});

When('I click on the formula & batch tab', async function ({ settingsPage, actionHelper }) {
    await actionHelper.waitforLoadPage();
    await actionHelper.click((settingsPage.getElements()).formulaAndBatchTab);
});

Then('I see application booths section', async function ({ settingsPage }) {
    await settingsPage.checkApplicationBoothsSection();
});

When('I click on add booth button in application booths section', async function ({ settingsPage, actionHelper }) {
    const addBoothButton = (settingsPage.getElements()).addBoothButton;
    await actionHelper.click(addBoothButton);
});

Then('I see add application booths text in dialog with cancel, add buttons and booth name input field', async function ({ assertHelper, settingsPage }) {
    await assertHelper.toBeVisible((settingsPage.getElements()).addApplicationBoothText);
    await assertHelper.toBeVisible((settingsPage.getElements()).addApplicationBoothsDialog);
    await assertHelper.toBeVisible((settingsPage.getElements()).cancelButton);
    await assertHelper.toBeVisible((settingsPage.getElements()).addButton);
    await assertHelper.toBeVisible((settingsPage.getElements()).addBoothInputField);
});

When('I enter booth name as {string}', async function ({ settingsPage, actionHelper }, boothName: string) {
    await actionHelper.type((settingsPage.getElements()).addBoothInputField, boothName);
});

When('I click on add button in add application booths dialog', async function ({ settingsPage, actionHelper }) {
    await actionHelper.click((settingsPage.getElements()).addButton);
    await actionHelper.waitforLoadPage();
});

Then('I see {string} added in application booths list', async function ({ assertHelper, page }, boothName: string) {
    await assertHelper.toBeVisible(page.getByText(boothName));
});

Then('I make all application booths inactive', async function ({ actionHelper, settingsPage }) {
    await actionHelper.customWait(5);
    await settingsPage.makeAllApplicationBoothsInactive();
});

Then('I make {int} application booths active', async function ({ settingsPage }, boothIndex: number) {
    await settingsPage.numberOfBoothsToActivate(boothIndex);
});

When('I {string} auto close batch', async function ({ settingsPage, actionHelper, assertHelper }, toggle: string) {
    const autoCloseBatchSwitch = settingsPage.getElements().autoCloseBatchSwitch;
    const shouldEnable = toggle.toLowerCase() === "enable";
    const isChecked = await assertHelper.isChecked(autoCloseBatchSwitch);

    // Only click if current state doesn't match desired state
    if (shouldEnable !== isChecked) {
        await actionHelper.click(autoCloseBatchSwitch);
    }

    // Verify final state
    if (shouldEnable) {
        await assertHelper.toBeChecked(autoCloseBatchSwitch);
    } else {
        await assertHelper.toBeUnchecked(autoCloseBatchSwitch);
    }
})

Then('I should see auto close batch is {string}', async function ({ assertHelper, settingsPage }, status: string) {
    const isEnabled = status.toLowerCase() === "enabled";
    const autoCloseBatchSwitch = settingsPage.getElements().autoCloseBatchSwitch;
    if (isEnabled) {
        await assertHelper.toBeChecked(autoCloseBatchSwitch);
    } else {
        await assertHelper.toBeUnchecked(autoCloseBatchSwitch);
    }
})

When('I {string} minimum ingredient quantity', async function ({ settingsPage, actionHelper, assertHelper }, toggle: string) {
    const minimumIngredientQuantitySwitch = settingsPage.getElements().minimumIngredientQuantitySwitch;
    const shouldEnable = toggle.toLowerCase() === "enable";
    const isChecked = await assertHelper.isChecked(minimumIngredientQuantitySwitch);

    // Only click if current state doesn't match desired state
    if (shouldEnable !== isChecked) {
        await actionHelper.click(minimumIngredientQuantitySwitch);
    }

    // Verify final state
    if (shouldEnable) {
        await assertHelper.toBeChecked(minimumIngredientQuantitySwitch);
    } else {
        await assertHelper.toBeUnchecked(minimumIngredientQuantitySwitch);
    }
})

Then('I should see minimum ingredient quantity is {string}', async function ({ assertHelper, settingsPage }, status: string) {
    const isEnabled = status.toLowerCase() === "enabled";
    const minimumIngredientQuantitySwitch = settingsPage.getElements().minimumIngredientQuantitySwitch;
    if (isEnabled) {
        await assertHelper.toBeChecked(minimumIngredientQuantitySwitch);
    } else {
        await assertHelper.toBeUnchecked(minimumIngredientQuantitySwitch);
    }
})