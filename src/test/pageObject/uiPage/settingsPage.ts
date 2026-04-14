import { Page, Locator, expect } from "@playwright/test";

export default class SettingsPage {
    constructor(private readonly page: Page) { }

    // Buttons
    readonly addBoothButton = this.page.getByTestId('setting-add-booth-button');
    readonly addBoothNameButton = this.page.getByTestId('add-booth-button');
    readonly addButton = this.page.getByTestId('booth-dialog-submit-btn');
    readonly cancelButton = this.page.getByTestId('booth-dialog-cancel-btn');
    readonly closePopupButton = this.page.getByTestId('responsive-modal-close-button');
    readonly deleteBoothButtons = this.page.getByTestId('remove-booth-button');

    // Options
    readonly optionListItems = this.page.getByRole('option');

    // Alert
    readonly minimumIngredientQuantityAlert = this.page.getByTestId('minimum-quantity-alert');

    // Tabs
    readonly formulaAndBatchTab = this.page.getByRole('tab', { name: 'FORMULA & BATCH' });
    readonly generalTab = this.page.getByRole('tab', { name: 'GENERAL' });

    // Inputs & Dropdowns
    readonly primaryInput = this.page.getByRole('combobox', { name: /Primary UOM/i });
    readonly secondaryInput = this.page.getByRole('combobox', { name: /Secondary UOM/i });
    readonly totalInput = this.page.getByRole('combobox', { name: /Batch \/ Total UOM/i });
    readonly timezoneInput = this.page.getByRole('combobox', { name: /Timezone/i });
    readonly languageInput = this.page.getByRole('combobox', { name: /Language/i });
    readonly printerInput = this.page.getByRole('combobox', { name: /Placeholder/i });
    readonly printer2Input = this.page.getByRole('combobox', { name: /Placeholder2/i });

    // Minimum Ingredient Quantity
    readonly minimumIngredientQuantityInput = this.page.getByTestId('minimum-ingredient-quantity-input').locator('input[type="number"]');

    // Switches
    readonly autoCloseBatchSwitch = this.page.getByRole('switch', { name: 'Enabled' });
    readonly minimumIngredientQuantitySwitch = this.page.getByTestId('minimum-ingredient-quantity-switch');

    // Booth Assignment
    readonly addBoothInputField = this.page.getByTestId('booth-name-text-field0').locator('input');
    readonly boothCheckboxes = this.page.locator('[data-field="isActive"]').getByRole('checkbox');
    readonly activeRows = this.page.locator('.MuiDataGrid-row > [data-field="isActive"]');
    readonly boothNameRows = this.page.locator('.MuiDataGrid-row > [data-field="name"]');
    readonly removeBoothRows = this.page.locator('.MuiDataGrid-row > [data-field="remove"]');

    // Loaders
    readonly loadingOverlay = this.page.getByTestId('loading-overlay');

    // Dialogs
    readonly addApplicationBoothsDialog = this.page.getByTestId('booth-dialog');
    readonly addApplicationBoothsDialogHeading = this.page.getByRole('dialog', { name: 'Add Application Booths' });

    // Headings
    readonly applicationBoothsSection = this.page.getByRole('heading', { name: 'Application Booths' });
    readonly minimumIngredientQuantitySection = this.page.getByRole('heading', { name: 'Minimum Ingredient Quantity' });
    readonly unitsOfMeasureSection = this.page.getByRole('heading', { name: 'Units of Measure' });
    readonly autoCloseBatchSection = this.page.getByRole('heading', { name: 'Auto-Close Batch' });
    readonly generalSection = this.page.getByRole('heading', { name: 'General' });
    readonly printerSettingsSection = this.page.getByRole('heading', { name: 'Printer Settings' });



    // ==================== DYNAMIC SELECTORS ====================

    selectOption(uom: string) {
        return this.page.getByRole('option', { name: uom, exact: true });
    }

    boothRow(boothName: string) {
        return this.page.locator('.MuiDataGrid-row').filter({
            has: this.page.locator('[data-field="name"]', { hasText: new RegExp(`^${boothName}$`) })
        });
    }

    removeBoothButton(boothName: string) {
        return this.boothRow(boothName).getByTestId('remove-booth-button');
    }

    dropdownOption(dropdownName: string) {
        return this.page.getByRole('combobox', { name: new RegExp(dropdownName, 'i') });
    }

    // ==================== NAVIGATION ====================

    async clickFormulaBatchTab() {
        await this.formulaAndBatchTab.click();
        await this.waitForFormulaBatchTab();
    }

    async waitForFormulaBatchTab() {
        await this.page.waitForResponse(
            response => response.url().endsWith('/settings/formula-batch') && response.status() === 200 && response.request().method() === 'POST'
        );
    }

    async clickGeneralTab() {
        await this.generalTab.click();
        await this.waitForGeneralTab();
    }

    async waitForGeneralTab() {
        await this.page.waitForResponse(
            response => response.url().endsWith('/settings/general') && response.status() === 200 && response.request().method() === 'POST'
        );
    }

    // ==================== UOM SETTINGS ====================

    /**
     * Selects a value from dropdown and verifies selection
     * @param dropdownType 'Primary UOM', 'Secondary UOM', 'Batch / Total UOM', 'Timezone'
     * @param value The value to select from the dropdown 'g', 'gal', '(UTC -04:00) America/New_York' etc
     */
    async selectDropdownValue(dropdownType: string, value: string) {
        const input = this.dropdownOption(dropdownType);
        const currentValue = (await input.inputValue()).trim();
        if (currentValue === value.trim()) return;

        const isTimezone = dropdownType.toLowerCase() === 'timezone';
        const bffResponse = isTimezone ? this.waitForGeneralTab(): this.waitForFormulaBatchTab();

        await input.click();
        await this.selectOption(value).click();
        await bffResponse;
        await expect(input).toHaveValue(value);
    }

    // ==================== APPLICATION BOOTHS ====================

    /**
     * Sets the activation state for application booths
     * @param activate True to activate booths, false to deactivate
     * @param boothCount Number of booths to update. If omitted, updates all booths.
     * @throws Error if boothCount exceeds available booths
     */
    private async setBoothsActiveState(activate: boolean, boothCount?: number) {
        await this.boothCheckboxes.first().waitFor({ state: 'visible' });
        const totalBooths = await this.boothCheckboxes.count();

        if (boothCount !== undefined && boothCount > totalBooths) {
            throw new Error(`Requested ${boothCount} booths but only ${totalBooths} available`);
        }

        const count = boothCount ?? totalBooths;

        for (let i = 0; i < count; i++) {
            const checkbox = this.boothCheckboxes.nth(i);
            const isChecked = await checkbox.isChecked();

            if (isChecked !== activate) {
                await checkbox.click();
                await this.waitForFormulaBatchTab();
                await expect(this.loadingOverlay).toBeHidden();
            }

            if (activate) {
                await expect(checkbox).toBeChecked();
            } else {
                await expect(checkbox).not.toBeChecked();
            }
        }
    }

    /**
     * Activates application booths
     * @param boothsToActivate Number of booths to activate. If omitted, activates all booths.
     */
    async activateApplicationBooths(boothsToActivate?: number) {
        await this.setBoothsActiveState(true, boothsToActivate);
    }

    /**
     * Deactivates application booths
     * @param boothsToDeactivate Number of booths to deactivate. If omitted, deactivates all booths.
     */
    async deactivateApplicationBooths(boothsToDeactivate?: number) {
        await this.setBoothsActiveState(false, boothsToDeactivate);
    }

    async getTotalApplicationBooths() {
        return await this.activeRows.count();
    }

    async deleteBoothByName(boothName: string) {
        const removeButton = this.removeBoothButton(boothName);
        await removeButton.click();
        await this.waitForFormulaBatchTab();
        await expect(removeButton).not.toBeVisible();
    }

    // ==================== TOGGLE SETTINGS ====================

    /**
     * Toggles the Auto Close Batch switch
     * @param enable True to enable, false to disable
     */
    async toggleAutoCloseBatch(enable: boolean) {
        await this.toggleSwitch(this.autoCloseBatchSwitch.first(), enable);
    }

    /**
     * Toggles the Minimum Ingredient Quantity switch
     * @param enable True to enable, false to disable
     */
    async toggleMinimumIngredientQuantity(enable: boolean) {
        await this.toggleSwitch(this.minimumIngredientQuantitySwitch, enable);
    }

    private async toggleSwitch(switchLocator: Locator, enable: boolean) {
        const isChecked = await switchLocator.isChecked();
        if (enable !== isChecked) {
            await switchLocator.click();
            await this.waitForFormulaBatchTab();
        }
        if (enable) {
            await expect(switchLocator).toBeChecked();
        } else {
            await expect(switchLocator).not.toBeChecked();
        }
    }

    // ==================== Validation Methods ====================

    /**
     * Verifies dropdown value or options based on expected count:
     * - 1 item: verifies current selected value
     * - 2–3 items: verifies dropdown contains expected options (subset)
     * - 4+ items: verifies dropdown options match exactly (deep equality)
     */
    async verifyDropdownOptions(dropdownType: string, expectedOptions: string[]) {
        const input = this.dropdownOption(dropdownType);

        if (expectedOptions.length === 1) {
            await expect(input).toHaveValue(expectedOptions[0]);
            return;
        }

        await input.click();
        await this.optionListItems.first().waitFor({ state: 'visible', timeout: 5000 });
        const actualOptions = (await this.optionListItems.allTextContents()).map(opt => opt.trim());

        if (expectedOptions.length <= 3) {
            expect(actualOptions).toEqual(expect.arrayContaining(expectedOptions));
        } else {
            expect(actualOptions).toEqual(expectedOptions);
        }
    }

    /**
     * Verifies the Auto Close Batch switch state
     * @param enabled Expected state
     */
    async verifyAutoCloseBatchState(enabled: boolean) {
        if (enabled) {
            await expect(this.autoCloseBatchSwitch.first()).toBeChecked();
        } else {
            await expect(this.autoCloseBatchSwitch.first()).not.toBeChecked();
        }
    }

    /**
     * Verifies the Minimum Ingredient Quantity switch state
     * @param enabled Expected state
     */
    async verifyMinimumIngredientQuantityState(enabled: boolean) {
        if (enabled) {
            await expect(this.minimumIngredientQuantitySwitch).toBeChecked();
        } else {
            await expect(this.minimumIngredientQuantitySwitch).not.toBeChecked();
        }
    }
}