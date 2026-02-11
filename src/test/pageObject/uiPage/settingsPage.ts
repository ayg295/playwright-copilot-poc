import { Page } from "@playwright/test";
import AssertHelper from "../../../support/commands/assertHelper";
import ActionHelper from "../../../support/commands/actionHelper";

export default class SettingsPage {

    constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) {
    }

    private Elements = {
        // Buttons
        settingsTabs: this.page.locator('[type="button"][role="tab"]'), //locator

        generalTab: this.page.locator('[href="/settings/general"]'), //locator
        formulaAndBatchTab: this.page.locator('[href="/settings/formula-batch"]'), //locator
        // Booth Assignment locators
        addBoothButton: this.page.locator('//button[@data-testid="setting-add-booth-button"]'), //locator
        cancelButton: this.page.locator('//button[@data-testid="booth-dialog-cancel-btn"]'), //locator
        addButton: this.page.locator('//button[@data-testid="booth-dialog-submit-btn"]'), //locator
        addBoothNameButton: this.page.locator('//button[@data-testid="add-booth-button"]'), //locator
        addBoothInputField: this.page.locator('//div[@data-testid="booth-name-text-field0"]//input'), //locator

        // Inputs
        primaryUomInput: this.page.getByRole('combobox', { name: /Primary UOM/i }), //combobox
        secondaryUomInput: this.page.getByRole('combobox', { name: /Secondary UOM/i }), //combobox
        totalUomInput: this.page.getByRole('combobox', { name: /Batch \/ Total UOM/i }), //combobox
        timezoneInput: this.page.getByRole('combobox', { name: /Timezone/i }), //combobox
        //Auto Close Batch
        autoCloseBatchSwitch: this.page.getByRole('switch'), //switch toggle

        //Min Ingredient Quantity
        minimumIngredientQuantitySwitch: this.page.locator('[data-testid="minimum-ingredient-quantity-switch"]'), //switch toggle

        //
        selectUom: (uom: string) => this.page.getByRole('option', { name: uom, exact: true }), //function to select uom option

        // Texts
        applicationBoothsSection: this.page.getByText('Application Booths'), //text
        addApplicationBoothText: this.page.getByText('Add Application Booths'), //text
        //dialogs
        addApplicationBoothsDialog: this.page.locator('//div[@data-testid="booth-dialog"]') //locator
    }


    getElements() {
        return this.Elements;
    }

    async clickFormulaBatchTab() {
        await this.actionHelper.click(this.Elements.formulaAndBatchTab);
        await this.actionHelper.waitForBffResponse('batch/booth', 'POST', 200)
    }

    //Selects the UOM from the dropdown.
    //param uom The unit of measure to select (e.g., 'g', 'gal', 'Kg', etc.).
    async setUom(uom_type, uom: string) {
        await this.actionHelper.click(this.Elements[`${uom_type}Input`]);
        await this.actionHelper.click(this.Elements.selectUom(uom)); //g, gal,Kg etc
        await this.actionHelper.waitforLoadPage();
    };

    async checkApplicationBoothsSection() {
        await this.assertHelper.toBeVisible(this.Elements.applicationBoothsSection);
    };


    async makeAllApplicationBoothsInactive() {
        const checkboxes = this.page.locator('[data-field="isActive"]').locator('[class="PrivateSwitchBase-input mui-j8yymo"][type="checkbox"]');
        await this.actionHelper.uncheckAll(checkboxes, 5000);
    }

    async getTotalApplicationBooths() {
        const boothRows = this.page.locator('.MuiDataGrid-row > [data-field="isActive"]')
        return await boothRows.count();
    }

    async numberOfBoothsToActivate(rowIndex: number) {
        const checkboxContainers = this.page.locator('[data-field="isActive"]').locator('[class="PrivateSwitchBase-input mui-j8yymo"][type="checkbox"]');
        await this.actionHelper.waitForSelector(checkboxContainers);
        await this.actionHelper.checkFirstN(checkboxContainers, rowIndex, 5000);
    }
}