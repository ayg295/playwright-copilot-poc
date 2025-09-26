import { Then, When, } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { actionHelper, assertHelper, settingsPage } from "../../../support/commands/getPages";


Then('I should be on the Settings page', async function () {
    await assertHelper.toBeVisible((await settingsPage.getElements()).settingsTabs);
});

When('I click on the formula and batch tab', async function () {
    await settingsPage.clickFormulaBatchTab();
});

Then('I should be viewing the formula and batch settings', async function () {
    await assertHelper.toBeVisibleByText((await settingsPage.getElements()).primaryUomInput);
});

When('I set the {string} setting to {string}', async function (uom_type, uom) {
    await settingsPage.setUom(uom_type, uom);
});
