import { expect, Page, Locator } from "@playwright/test";
import { DataTable } from "playwright-bdd";
import ActionHelper from "../../../support/commands/actionHelper";

export default class SearchPage {

    // Buttons
    readonly addFavoriteButton = this.page.getByRole('button', { name: /FAVORITES/i });
    readonly addRepairOrderButton = this.page.getByTestId('add-repair-order');
    readonly attachRepairOrderButton = this.page.getByRole('button', { name: /Attach Repair Order/i });
    readonly clearRepairOrderButton = this.page.locator('[type="button"][aria-label="Clear"]');
    readonly closeCompareButton = this.page.locator('[type="button"][aria-label="close"]');
    readonly closeFlyoutButton = this.page.locator('[type="button"][name="close"]');
    readonly closeResponsiveModalButton = this.page.getByTestId('responsive-modal-close-button');
    readonly compareButton = this.page.getByRole('button', { name: /Compare 2\/2/i });
    readonly continueWithoutRepairOrderButton = this.page.getByTestId('responsive-modal-cancel-button');
    readonly detailViewButton = this.page.locator('[class*="mui-1ctvry3"]');
    readonly formulaDetailsButton = this.page.getByRole('button', { name: /DETAILS/i });
    readonly mixABatchButton = this.page.getByRole('button', { name: 'mix-a-batch' });
    readonly removeRepairOrderButton = this.page.getByTestId('remove-repair-order');
    readonly repairOrderDropdownButton = this.page.locator('[type="button"][aria-label="Open"][title="Open"]');
    readonly saveAsFavoriteButton = this.page.locator('[aria-label="save-as-favorite"]');
    readonly searchButton = this.page.getByRole('button', { name: /SEARCH/i });
    readonly tileViewButton = this.page.locator('[class*="mui-1ctvry3"]');
    readonly unattachRepairOrderButton = this.page.getByRole('button', { name: /Yes, Remove RO #/i });
    readonly variantKeyButton = this.page.getByRole('button', { name: /KEY/i });
    readonly flopTab = this.page.getByRole('tab', { name: /FLOP/i });
    readonly faceTab = this.page.getByRole('tab', { name: /FACE/i });

    // Inputs & Filters
    readonly formulaSearchInput = this.page.getByPlaceholder('Color Code (e.g. 3R3)').or(this.page.getByRole('textbox', { name: 'Enter search terms' }));
    readonly makeFilter = this.page.getByTestId('make-select');
    readonly modelFilter = this.page.getByTestId('model-select');
    readonly repairOrderInput = this.page.getByRole('combobox', { name: 'Repair Order' });
    readonly yearsFilter = this.page.getByTestId('year-select');

    // Checkboxes
    readonly compareCheckboxes = this.page.locator('[type="checkbox"][name="select_row"]');

    // Table Columns
    readonly coarseness = this.page.locator('.MuiDataGrid-row > [data-field="coarseness"]');
    readonly colorName = this.page.locator('.MuiDataGrid-row > [data-field="metaData.colorName"]');
    readonly oem = this.page.locator('.MuiDataGrid-row > [data-field="metaData.manufacturer"]');
    readonly productQuality = this.page.locator('.MuiDataGrid-row > [data-field="productQuality"]');
    readonly variantDescription = this.page.locator('.MuiDataGrid-row > [data-field="variantDescription"]');

    // Tables & Lists
    readonly ingredientList = this.page.locator('[class="gcp-ingredient-table"]');
    readonly ingredientTable = this.page.locator('[class="gcp-ingredient-table"]');

    // Headers & Titles
    readonly colorNameTitle = this.page.locator('[class="PageableTitleBar_dialog-header-label__zx6yK"]');
    readonly formulaFlyoutHeader = this.page.locator('[class="FormulaDetailsFlyoutBody_formula-details-label__aDplh"]');
    readonly numberBadge = this.page.getByTestId('number-badge-outer');
    readonly repairOrderHeader = this.page.locator('[data-testid="repairOrderHeader"]');
    readonly repairOrderTitle = this.page.getByTestId('repair-order-title');
    readonly repairOrderTitleMobile = this.page.locator('[class="MuiBox-root mui-brsa7g"]');
    readonly variantKeyDialog = this.page.locator('[role="dialog"]');
    readonly variantKeyDialogMobile = this.page.locator('[class="MuiBox-root mui-1sm2s1z"]');

    // Tiles & Containers
    readonly formulaTile = this.page.locator('[class*=MuiCard-root]');
    readonly formulaVariantTiles = this.page.locator('[href*="variantPicker"]');
    readonly variantPicker = this.page.locator('[class*="variantPicker_variantPageContainer"]');



    constructor(private readonly page: Page, private commands: ActionHelper) { }

    // "Getter-Style" Dynamic Selector (The Hybrid)
    // We use a method here because TS getters don't allow parameters.
    selectFilterValue(value: string) {
        return this.page.locator(`[role="option"][data-value="${value}"]`);
    }
    formulaVariantTile(formula_number: string) {
        return this.page.locator(`[href*="variantPicker/${formula_number}"]`);
    }
    formulaVariantTileColorName(color_name: string) {
        return this.page.getByText(color_name).first()
    }
    /** Selects heading by its readable name */
    headingName(heading_name: string) {
        return this.page.getByRole('heading', { name: heading_name });
    }
    // Returns the string value of the 'class' attribute of the parent element containing variant tiles
    async headingContainerClass(heading_name: string) { 
        return await this.headingName(heading_name)
            .locator('..') 
            .first() 
            .getAttribute('class'); 
    }

    /**
     * Computed Locator (Hybrid Pattern)
     * Uses a 'get' to dynamically evaluate the grid state at the moment of access.
     */
    get formulaResultsGrid(): Locator {
        return this.page.locator('[class*="MuiBox-root"]').filter({ has: this.formulaVariantTiles });
    }
    // ==================== NAVIGATION ====================

    async goto() {
        await this.page.goto('formulas/search');
        await this.page.waitForLoadState('load');
    }

    // ==================== SEARCH & FILTER ====================

    async enterAndSearchByColorCode(search_text: string) {
        await this.searchButton.waitFor();
        await this.formulaSearchInput.first().fill(search_text);
        await this.searchButton.click();
        await this.page.waitForTimeout(2000);
    }

    async selectFilter(filter: 'make' | 'model' | 'years', value: string) {
        const key = `${filter.toLowerCase()}Filter`;
        const locator = (this as any)[key] as Locator;
        if (!locator) {
            throw new Error(`Locator not found for: "${key}"`);
        }
        await locator.click();
        await this.selectFilterValue(value).click();
    }

    async selectSort(sort_option: string) {
        await this.page.getByText('Sort by:')
            .locator('xpath=..')
            .getByRole('combobox')
            .click()
        await this.page.getByRole('option', { name: sort_option }).click();
    }

    // ==================== COMPARE & SELECT ====================

    async selectCheckboxByColorName(color_name: string) {
        const rowIndex = await this.commands.getRowIndexOfAnyObj(this.colorName, color_name);
        await this.compareCheckboxes.nth(rowIndex).check();
    }

    async selectCheckboxByVariantName(variant_name: string) {
        // We do not prefer xpath, but for now the containing variant card has no readable name
        const variantHeading = this.headingName(variant_name);
        const checkbox = variantHeading
            .locator('xpath=..')
            .locator('xpath=..')
            .getByRole('checkbox');
        await checkbox.check();
    }

    async compareFirstTwoFormulas() {
        await this.compareCheckboxes.nth(0).check();
        await this.compareCheckboxes.nth(1).check();
        await this.compareButton.click();
    }

    async selectCompare() {
        await this.compareButton.click();
        // Wait for the BFF compare API call to complete
        await this.commands.waitForBffResponse("formulas/compare", "POST", 200, 30000);
    }

    // ==================== FORMULA DETAILS ====================

    async selectDetailsByFormulaNumber(formula_number: string) {
        await this.formulaVariantTile(formula_number).click();
        await this.numberBadge.first().waitFor();
        // TO-DO Optional Wait for the BFF Formula Details API call (GET) to complete,
        // await this.page.waitForResponse(response =>
        //   response.url().includes("/formulas/") &&
        //   response.request().method() === "GET" &&
        //   response.status() === 200,
        //   { timeout: 15000 }
        // );
    }

    async selectGroupByColorName(color_name: string) {
        await this.formulaVariantTileColorName(color_name).click()
        await this.numberBadge.first().waitFor();
    }

    async selectDetailsByVariantName(variant_name: string) {
        await this.headingName(variant_name).click();
        //await this.page.waitForTimeout(5000);
        await this.mixABatchButton.first().waitFor();
    }

    // ==================== REPAIR ORDER ====================

    async addRepairOrder(repair_order: string) {
        await this.addRepairOrderButton.click();
        await this.repairOrderInput.fill(repair_order);
        const firstOption = this.page.locator('[role="option"]').first();

        try {
            await expect(firstOption).toBeVisible();
        } catch (e) {
            await this.page.reload();
            throw new Error(`[RepairOrder] No options appeared for: "${repair_order}" after 5s.`);
        }
        await firstOption.click();
        await this.attachRepairOrderButton.click();
    }

    async removeRepairOrder() {
        await this.removeRepairOrderButton.click();
        await this.unattachRepairOrderButton.click();
    }

    // ==================== FAVORITES ====================

    async addFavorite(data_table: DataTable) {
        await this.page.waitForLoadState('load');
        const data = data_table.hashes()[0];
        await this.page.locator('[type="text"][name="name"]').fill(data["Favorite Name"]);
        await this.page.locator(data["Category"]).click();
        await this.page.locator(data["Mix Ratio"]).click();
        await this.saveAsFavoriteButton.click();
    }

    // ==================== VALIDATION ====================

    async formulaResultTable(data_table: DataTable) {
        await this.page.waitForLoadState('load');
        await expect(this.formulaResultsGrid.first()).toBeVisible();

        const data = data_table.hashes();
        for (let i = 0; i < data.length; i++) {
            const row = data[i];

            // Assertions already handle the waiting/async logic
            if (row["Product Quality"]) {
                await expect(this.productQuality.nth(i)).toHaveText(row["Product Quality"]);
            }
            if (row["Color Name"]) {
                await expect(this.colorName.nth(i)).toHaveText(row["Color Name"]);
            }
            if (row["OEM"]) {
                await expect(this.oem.nth(i)).toHaveText(row["OEM"]);
            }
            if (row["Variant"]) {
                await expect(this.variantDescription.nth(i)).toHaveText(row["Variant"]);
            }
            if (row["Coarseness"]) {
                await expect(this.coarseness.nth(i)).toHaveText(row["Coarseness"]);
            }
        }
    }

    async validateTileCount(expected_count: number) {
        const tileElements = this.formulaTile;

        if ((await tileElements.count()) != expected_count) {
            throw new Error(`Number of formula tile results did not match expected value "${expected_count}"`);
        }
    }

    async validateVariantOrder(...variants: string[]) { 
        // Get the container class using the first variant 
        const containerClass = await this.headingContainerClass(variants[0]); 
        const containers = this.page.locator(`[class="${containerClass}"]`); 
        for (let i = 0; i < variants.length; i++) {   
            const heading = containers.nth(i).getByRole('heading'); 
            await expect(heading).toHaveText(variants[i]); 
        } 
    }
}