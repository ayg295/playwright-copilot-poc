import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";

export default class SettingsPage {

    constructor(private page: Page) { }

    private Elements = {
        // Buttons
        settingsTabs: '[type="button"][role="tab"]', //locator

        // Inputs
        primaryUomInput: /Primary UOM/i, //combobox
        secondaryUomInput: /Secondary UOM/i, //combobox
        totalUomInput: /Batch \/ Total UOM/i //combobox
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

    async getElements() {
        return this.Elements;
    }
}