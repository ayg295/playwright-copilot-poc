import { expect, Page, Locator } from "@playwright/test";
import { DataTable } from "playwright-bdd";
import ActionHelper from "../../../support/commands/actionHelper";

export default class SearchPage {

    // Buttons
    readonly addFavoriteButton = this.page.getByRole('button', { name: /FAVORITES/i });
    readonly addRepairOrderButton = this.page.getByTestId('add-repair-order');
    readonly attachRepairOrderButton = this.page.getByRole('button', { name: /Attach Repair Order/i });
    readonly closeModalButton = this.page.getByRole('dialog').getByRole('button', { name: /close/i });
    readonly closeDrawerButton = this.page.locator('[type="button"][name="close"]');
    readonly compareButton = this.page.getByRole('button', { name: /Compare 2\/2/i });
    readonly detailViewButton = this.page.locator('[class*="mui-1ctvry3"]');
    readonly formulaDetailsButton = this.page.getByRole('button', { name: /DETAILS/i });
    readonly mixABatchButton = this.page.getByRole('button', { name: 'mix-a-batch' });
    readonly removeRepairOrderButton = this.page.getByTestId('remove-repair-order');
    readonly saveAsFavoriteButton = this.page.getByRole('button', { name: /SAVE AS FAVORITE/i });
    readonly searchButton = this.page.getByRole('button', { name: /SEARCH/i });
    readonly tileViewButton = this.page.locator('[class*="mui-1ctvry3"]');
    readonly unattachRepairOrderButton = this.page.getByRole('button', { name: /Yes, Remove RO #/i });
    readonly variantKeyButton = this.page.getByRole('button', { name: /KEY/i });
    readonly flopTab = this.page.getByRole('tab', { name: /FLOP/i });
    readonly faceTab = this.page.getByRole('tab', { name: /FACE/i });
    readonly spectroReadingButton = this.page.getByRole('button', { name: /SPECTRO READING/i });
    readonly spectroEditButton = this.page.getByRole('button', { name: /EDIT READING/i });
    readonly spectroRemoveButton = this.page.getByRole('button', { name: /Remove Reading/i });
    readonly selectButton = this.page.getByRole('button', { name: /SELECT/i });

    // Inputs & Filters
    readonly formulaSearchInput = this.page.getByPlaceholder('Color Code (e.g. 3R3)').or(this.page.getByRole('textbox', { name: 'Enter search terms' }));
    readonly makeFilter = this.page.getByTestId('make-select');
    readonly modelFilter = this.page.getByTestId('model-select');
    readonly repairOrderInput = this.page.getByRole('combobox', { name: 'Repair Order' });
    readonly yearsFilter = this.page.getByTestId('year-select');

    private readonly filterMap = {
        Make: this.makeFilter,
        Model: this.modelFilter,
        Years: this.yearsFilter
    };

    // Table Columns
    readonly coarseness = this.page.getByRole('gridcell').locator('[data-field="coarseness"]:scope');
    readonly colorName = this.page.getByRole('gridcell').locator('[data-field="metaData.colorName"]:scope');
    readonly oem = this.page.getByRole('gridcell').locator('[data-field="metaData.manufacturer"]:scope');
    readonly productQuality = this.page.getByRole('gridcell').locator('[data-field="productQuality"]:scope');
    readonly variantDescription = this.page.getByRole('gridcell').locator('[data-field="variantDescription"]:scope');
    readonly readingName = this.page.getByRole('gridcell').locator('[data-field="Name"]:scope');
    readonly readingDate = this.page.getByRole('gridcell').locator('[data-field="spectralReadings"]:scope');

    // Tables & Lists
    readonly ingredientList = this.page.locator('[class="gcp-ingredient-table"]');
    readonly ingredientTable = this.page.locator('[class="gcp-ingredient-table"]');

    // Headers & Titles
    readonly numberBadge = this.page.getByTestId('number-badge-outer');
    readonly repairOrderTitle = this.page.getByTestId('repair-order-title');
    readonly repairOrderTitleMobile = this.page.getByText('RO #');
    readonly variantKeyDialog = this.page.getByRole('dialog');
    readonly variantKeyDialogMobile = this.page.locator('[class="MuiBox-root mui-1sm2s1z"]');

    // Tiles & Containers
    readonly formulaTile = this.page.locator('[class*=MuiCard-root]');
    readonly formulaVariantTiles = this.page.locator('[href*="variantPicker"]');



    constructor(private readonly page: Page, private commands: ActionHelper) { }

    // "Getter-Style" Dynamic Selector (The Hybrid)
    // We use a method here because TS getters don't allow parameters.
    selectFilterValue(value: string) {
        return this.page.locator(`[role="option"][data-value="${value}"]`);
    }
    formulaVariantTile(formulaNumber: string) {
        return this.page.locator(`[href*="variantPicker/${formulaNumber}"]`);
    }
    formulaVariantTileColorName(colorName: string) {
        return this.page.getByText(colorName).first()
    }
    /** Selects heading by its readable name */
    headingName(headingName: string) {
        return this.page.getByRole('heading', { name: headingName });
    }
    // Returns the string value of the 'class' attribute of the parent element containing variant tiles
    async headingContainerClass(headingName: string) { 
        return await this.headingName(headingName)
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

    async enterAndSearchByColorCode(searchText: string) {
        await this.searchButton.waitFor();
        await this.formulaSearchInput.first().fill(searchText);
        await this.searchButton.click();
        await this.page.waitForTimeout(2000);
    }

    async selectFilter(filter: keyof typeof this.filterMap, value: string) {
        await this.filterMap[filter].click();
        await this.selectFilterValue(value).click();
    }

    async selectSort(sortOption: string) {
        await this.page.getByText('Sort by:')
            .locator('xpath=..')
            .getByRole('combobox')
            .click()
        await this.page.getByRole('option', { name: sortOption }).click();
    }

    // ==================== COMPARE & SELECT ====================

    async selectCheckboxByVariantName(variantName: string) {
        // We do not prefer xpath, but for now the containing variant card has no readable name
        const variantHeading = this.headingName(variantName);
        const checkbox = variantHeading
            .locator('xpath=..')
            .locator('xpath=..')
            .getByRole('checkbox');
        await checkbox.check();
    }

    async selectCompare() {
        await this.compareButton.click();
        // Wait for the BFF compare API call to complete
        await this.commands.waitForBffResponse("formulas/compare", "POST", 200, 30000);
    }

    // ==================== FORMULA DETAILS ====================

    async selectDetailsByFormulaNumber(formulaNumber: string) {
        await this.formulaVariantTile(formulaNumber).click();
        await this.numberBadge.first().waitFor();
        // TO-DO Optional Wait for the BFF Formula Details API call (GET) to complete,
        // await this.page.waitForResponse(response =>
        //   response.url().includes("/formulas/") &&
        //   response.request().method() === "GET" &&
        //   response.status() === 200,
        //   { timeout: 15000 }
        // );
    }

    async selectGroupByColorName(colorName: string) {
        await this.formulaVariantTileColorName(colorName).click()
        await this.numberBadge.first().waitFor();
    }

    async selectDetailsByVariantName(variantName: string) {
        await this.headingName(variantName).click();
        //await this.page.waitForTimeout(5000);
        await this.mixABatchButton.first().waitFor();
    }

    // ==================== REPAIR ORDER ====================

    async addRepairOrder(repairOrder: string) {
        await this.addRepairOrderButton.click();
        await this.repairOrderInput.fill(repairOrder);
        const firstOption = this.page.locator('[role="option"]').first();

        try {
            await expect(firstOption).toBeVisible();
        } catch (e) {
            await this.page.reload();
            throw new Error(`[RepairOrder] No options appeared for: "${repairOrder}" after 5s.`);
        }
        await firstOption.click();
        await this.attachRepairOrderButton.click();
    }

    async removeRepairOrder() {
        await this.removeRepairOrderButton.click();
        await this.unattachRepairOrderButton.click();
    }

    // ==================== FAVORITES ====================

    async addFavorite(dataTable: DataTable) {
        await this.page.waitForLoadState('load');
        const data = dataTable.hashes()[0];
        await this.page.locator('[type="text"][name="name"]').fill(data["Favorite Name"]);
        await this.page.locator(data["Category"]).click();
        await this.page.locator(data["Mix Ratio"]).click();
        await this.saveAsFavoriteButton.click();
    }

    // ==================== VALIDATION ====================

    async validateFormulaResultTable(dataTable: DataTable) {
        await this.page.waitForLoadState('load');
        await expect(this.formulaResultsGrid.first()).toBeVisible();

        const data = dataTable.hashes();
        await expect(this.productQuality).toHaveCount(data.length);

        for (let i = 0; i < data.length; i++) {
            const row = data[i];

            // Assertions already handle the waiting/async logic
            if (row["Product Quality"]) {
                await expect.soft(this.productQuality.nth(i)).toHaveText(row["Product Quality"]);
            }
            if (row["Color Name"]) {
                await expect.soft(this.colorName.nth(i)).toHaveText(row["Color Name"]);
            }
            if (row["OEM"]) {
                await expect.soft(this.oem.nth(i)).toHaveText(row["OEM"]);
            }
            if (row["Variant"]) {
                await expect.soft(this.variantDescription.nth(i)).toHaveText(row["Variant"]);
            }
            if (row["Coarseness"]) {
                await expect.soft(this.coarseness.nth(i)).toHaveText(row["Coarseness"]);
            }
        }
    }

    async validateVariantOrder(...variants: string[]) { 
        // Get the container class using the first variant 
        const containerClass = await this.headingContainerClass(variants[0]); 
        const containers = this.page.locator(`[class="${containerClass}"]`); 
        for (let i = 0; i < variants.length; i++) {   
            const heading = containers.nth(i).getByRole('heading'); 
            await expect.soft(heading).toHaveText(variants[i]); 
        } 
    }
}