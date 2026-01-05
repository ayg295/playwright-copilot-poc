import { Page } from "@playwright/test";
import { actionHelper, assertHelper } from "../../commands/getPages";

export default class SettingsPage {

    constructor(private page: Page) { }

    private Elements = {
        // Buttons
        settingsTabs: '[type="button"][role="tab"]', //locator

        settingsTab: '//a[@href="/settings"]', //locator
        formulaAndBatchTab: '//a[@href="/settings/formula-batch"]', //locator
        // Booth Assignment locators
        addBoothButton: '//button[@data-testid="setting-add-booth-button"]', //locator
        cancelButton: '//button[@data-testid="booth-dialog-cancel-btn"]', //locator
        addButton: '//button[@data-testid="booth-dialog-submit-btn"]', //locator
        addBoothNameButton: '//button[@data-testid="add-booth-button"]', //locator
        addBoothInputField: '//div[@data-testid="booth-name-text-field0"]//input', //locator

        // Inputs
        primaryUomInput: /Primary UOM/i, //combobox
        secondaryUomInput: /Secondary UOM/i, //combobox
        totalUomInput: /Batch \/ Total UOM/i, //combobox
        // Texts
        applicationBoothsSection: 'Application Booths', //text
        addApplicationBoothText: 'Add Application Booths', //text
        //dialogs
        addApplicationBoothsDialog: '//div[@data-testid="booth-dialog"]' //locator
    }

    async clickFormulaBatchTab() {
        await actionHelper.clickByLocator(this.Elements.settingsTabs, 1);
    }

    //Selects the UOM from the dropdown.
    //param uom The unit of measure to select (e.g., 'g', 'gal', 'Kg', etc.).
    async setUom(uom_type, uom: string) {
        await actionHelper.clickByRole('combobox', this.Elements[`${uom_type}Input`]);
        await actionHelper.clickByRole('option', uom, true); //g, gal,Kg etc
        await actionHelper.waitforLoadPage();
    };
    async checkApplicationBoothsSection() {
        await assertHelper.toBeVisibleByText(this.Elements.applicationBoothsSection);
    };

    async getElements() {
        return this.Elements;
    }
}