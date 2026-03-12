import { Page, Locator, expect } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";


export default class SettingsPage {

    // Buttons
    readonly addBoothButton = this.page.getByTestId('setting-add-booth-button');
    readonly addBoothNameButton = this.page.getByTestId('add-booth-button');
    readonly addButton = this.page.getByTestId('booth-dialog-submit-btn');
    readonly cancelButton = this.page.getByTestId('booth-dialog-cancel-btn');

    //Alert
    readonly minimumIngredientQuantityAlert = this.page.getByTestId('minimum-quantity-alert');

    // Tabs
    readonly formulaAndBatchTab = this.page.getByRole('tab', { name: 'FORMULA & BATCH' });
    readonly generalTab = this.page.getByRole('tab', { name: 'GENERAL' });
    readonly settingsTabs = this.page.locator('[type="button"][role="tab"]');

    // Inputs & Dropdowns
    readonly primaryUomInput = this.page.getByRole('combobox', { name: /Primary UOM/i });
    readonly secondaryUomInput = this.page.getByRole('combobox', { name: /Secondary UOM/i });
    readonly timezoneInput = this.page.getByRole('combobox', { name: /Timezone/i });
    readonly totalUomInput = this.page.getByRole('combobox', { name: /Batch \/ Total UOM/i });

    // Switches
    readonly autoCloseBatchSwitch = this.page.getByRole('switch', { name: 'Enabled' });
    readonly minimumIngredientQuantitySwitch = this.page.getByTestId('minimum-ingredient-quantity-switch');

    // Booth Assignment
    readonly addBoothInputField = this.page.locator('//div[@data-testid="booth-name-text-field0"]//input');
    readonly boothCheckboxes = this.page.locator('[data-field="isActive"]').locator('[class="PrivateSwitchBase-input mui-j8yymo"][type="checkbox"]');
    readonly boothRows = this.page.locator('.MuiDataGrid-row > [data-field="isActive"]');
    readonly minimumIngredientQuantityInput = this.page.getByTestId('minimum-ingredient-quantity-input').locator('input[type="number"]');

    // Text Elements
    readonly addApplicationBoothText = this.page.getByText('Add Application Booths');
    readonly applicationBoothsSection = this.page.getByText('Application Booths');

    // Dialogs
    readonly addApplicationBoothsDialog = this.page.locator('//div[@data-testid="booth-dialog"]');

    constructor(private readonly page: Page, private commands: ActionHelper) { }


    // "Getter-Style" Dynamic Selector (The Hybrid)
    // We use a method here because TS getters don't allow parameters.
    uomOption(uom: string) {
        return this.page.getByRole('option', { name: uom, exact: true });
    }

    // ==================== NAVIGATION ====================

    async clickFormulaBatchTab() {
        await this.formulaAndBatchTab.click();
        await this.waitForFormulaBatchTab()
    }

    async waitForFormulaBatchTab() {
        await this.page.waitForResponse(
            response => response.url().includes('/settings/formula-batch'));
    }

    // ==================== UOM SETTINGS ====================

    /** Selects the UOM from the dropdown.
     * @param uom_type The UOM input type (primary, secondary, total)
     * @param uom The unit of measure to select (e.g., 'g', 'gal', 'Kg', etc.)
     */
    async setUom(uom_type: string, uom: string) {
        await this[`${uom_type}Input`].click();
        await this.uomOption(uom).click();
    }

    // ==================== APPLICATION BOOTHS ====================

    async checkApplicationBoothsSection() {
        await expect(this.applicationBoothsSection).toBeVisible();
    }

    async makeAllApplicationBoothsInactive() {
        await this.commands.uncheckAll(this.boothCheckboxes);
    }

    async getTotalApplicationBooths() {
        return await this.boothRows.count();
    }

    async numberOfBoothsToActivate(rowIndex: number) {
        await this.boothCheckboxes.first().waitFor({ state: 'visible' });
        await this.commands.checkFirstN(this.boothCheckboxes, rowIndex);
    }
}