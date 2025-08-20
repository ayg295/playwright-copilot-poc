import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";

export default class SettingsPage {

    constructor(private page: Page) { }

    private Elements = {
        // Buttons
        settingsTabs: '[type="button"][role="tab"]', //locator

        // Inputs
        primaryUOMInput: /Primary UOM/i, //combobox
        secondaryUOMInput: /Secondary UOM/i, //combobox
        totalUOMInput: /Batch \/ Total UOM/i //combobox
    }

    async clickFormulaBatchTab() {
        await actionHelper.clickByLocator(this.Elements.settingsTabs, 1);
    }

    //Selects the UOM from the dropdown.
    //param uom The unit of measure to select (e.g., 'g', 'gal', 'Kg', etc.).
    async setUOM(uomType, uom: string) {
        await actionHelper.clickByRole('combobox', this.Elements[`${uomType}Input`])
        await actionHelper.clickByRole('option', uom, true) //g, gal,Kg etc
        await actionHelper.waitforLoadPage()
    };

    async getElements() {
        return this.Elements;
    }
}