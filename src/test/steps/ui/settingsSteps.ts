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

When('I click on settings icon on the sidebar', async function () {
    const settingsTab = (await settingsPage.getElements()).settingsTab;
    await actionHelper.clickByLocator(settingsTab);
    await actionHelper.waitforLoadPage();
});

When('I click on the formula & batch tab', async function () {
    await actionHelper.waitforLoadPage();
    const formulaAndBatchTab = (await settingsPage.getElements()).formulaAndBatchTab;
    await actionHelper.clickByLocator(formulaAndBatchTab);
});

Then('I see application booths section', async function () {
    await settingsPage.checkApplicationBoothsSection();
});

When('I click on add booth button in application booths section', async function () {
    const addBoothButton = (await settingsPage.getElements()).addBoothButton;
    await actionHelper.clickByLocator(addBoothButton);
});

Then('I see add application booths text in dialog with cancel, add buttons and booth name input field', async function () {
    const addApplicationBoothText = (await settingsPage.getElements()).addApplicationBoothText;
    await assertHelper.toBeVisibleByText(addApplicationBoothText);
    const addApplicationBoothsDialog = (await settingsPage.getElements()).addApplicationBoothsDialog;
    await assertHelper.toBeVisible(addApplicationBoothsDialog);
    const cancelButton = (await settingsPage.getElements()).cancelButton;
    await assertHelper.toBeVisible(cancelButton);
    const addButton = (await settingsPage.getElements()).addButton;
    await assertHelper.toBeVisible(addButton);
    const addBoothInputField = (await settingsPage.getElements()).addBoothInputField;
    await assertHelper.toBeVisible(addBoothInputField);
});

When('I enter booth name as {string}', async function (boothName: string) {
    const addBoothInputField = (await settingsPage.getElements()).addBoothInputField;
    await actionHelper.enterTextByLocator(addBoothInputField, boothName);
});

When('I click on add button in add application booths dialog', async function () {
    const addButton = (await settingsPage.getElements()).addButton;
    await actionHelper.clickByLocator(addButton);
    await actionHelper.waitforLoadPage();
});

Then('I see {string} added in application booths list', async function (boothName: string) {
    await assertHelper.toBeVisibleByText(boothName);
});
