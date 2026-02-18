import { expect, Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";
import { DataTable } from "playwright-bdd";

export default class SearchPage {

    constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) { }

    private Elements = {
        //Locator
        productQuality: this.page.locator('.MuiDataGrid-row > [data-field="productQuality"]'),
        colorName: this.page.locator('.MuiDataGrid-row > [data-field="metaData.colorName"]'),
        oem: this.page.locator('.MuiDataGrid-row > [data-field="metaData.manufacturer"]'),
        variantDescription: this.page.locator('.MuiDataGrid-row > [data-field="variantDescription"]'),
        coarseness: this.page.locator('.MuiDataGrid-row > [data-field="coarseness"]'),
        // Buttons
        formulaDetailsButton: this.page.getByRole('button', { name: /DETAILS/i }), // button
        addRepairOrderButton: this.page.locator('[data-testid="add-repair-order"]'), //data-testid
        removeRepairOrderButton: this.page.locator('[data-testid="remove-repair-order"]'), //data-testid
        attachRepairOrderButton: this.page.getByRole('button', { name: /Attach Repair Order/i }), //button
        unattachRepairOrderButton: this.page.getByRole('button', { name: /Yes, Remove RO #/i }), //button
        closeFlyoutButton: this.page.locator('[type="button"][name="close"]'), //locator
        closeCompareButton: this.page.locator('[type="button"][aria-label="close"]'), //locator
        compareButton: this.page.getByRole('button', { name: /Compare 2\/2/i }), //button
        searchButton: this.page.getByRole('button', { name: /Search/i }), //button
        mixABatchButton: this.page.locator('[aria-label="mix-a-batch"]'),
        detailViewButton: this.page.locator('[class="MuiBox-root mui-cx1x0w"]'),//'[class*=MuiSvgIcon-colorDisabled]',
        tileViewButton: this.page.locator('[class="MuiBox-root mui-10by22o"]'),
        addFavoriteButton: this.page.getByRole('button', { name: /FAVORITES/i }), //button
        variantKeyButton: this.page.getByRole('button', { name: /KEY/i }), //button

        // Inputs
        formulaSearch: this.page.locator('[type="text"]'), //locator
        repairOrderDropdown: this.page.locator('[role="combobox"][type="text"]'), //locator
        makeFilter: this.page.locator('[data-testid="make-select"]'), //locator
        modelFilter: this.page.locator('[data-testid="model-select"]'), //locator
        yearsFilter: this.page.locator('[data-testid="year-select"]'), //locator

        selectFilterValue: (value: string) => this.page.locator(`[role="option"][data-value="${value}"]`),

        // Checkboxes
        compareCheckboxes: this.page.locator('[type="checkbox"][name="select_row"]'), //locator
        // Tables
        ingredientList: this.page.locator('[class="gcp-ingredient-table"]'), //locator

        // Headers
        formulaFlyoutHeader: this.page.locator('[class="FormulaDetailsFlyoutBody_formula-details-label__aDplh"]'), //locator
        repairOrderHeader: this.page.locator('[data-testid="repairOrderHeader"]'), //data-testid
        repairOrderTitle: this.page.locator('[class="MuiBox-root mui-13tqxrv"]'),//locator
        repairOrderTitleMobile: this.page.locator('[class="MuiBox-root mui-brsa7g"]'), //locator
        colorNameTitle: this.page.locator('[class="PageableTitleBar_dialog-header-label__zx6yK"]'), //"Color Name: BARCELONA RED MET."
        variantKeyDialog: this.page.locator('[role="dialog"]'), //"Variant Icon Key"
        variantKeyDialogMobile: this.page.locator('[class="MuiBox-root mui-1sm2s1z"]'), //"Variant Icon Key"
        
        // Misc
        formulaTile: this.page.locator('[class*=MuiCard-root]'), //locator
        formulaVariantTiles: this.page.locator('[href*="variantPicker"]'), //The full set of variant tile results
        ingredientTable: this.page.locator('[class="gcp-ingredient-table"]'), //locator
        variantPicker: this.page.locator('[class*="variantPicker_variantPageContainer"]'), //locator
        numberBadge: this.page.getByTestId('number-badge-outer')
    };

    // container element for all variant tile results
    async formulaResultsGrid() {
        return this.page.locator('[class*="MuiBox-root"]').filter({ has: this.Elements.formulaVariantTiles });
    };

    // To select a variant tile based on its formula number
    async formulaVariantTile(formula_number) {
        return this.page.locator(`[href*="variantPicker/${formula_number}"]`)
    };

    // To select any heading based on its readable name
    async headingName(heading_name) {
        return this.page.getByRole('heading', { name: `${heading_name}` })
    };

    getElements() {
        return this.Elements;
    };

    async goto() {
        await this.actionHelper.navigateTo(process.env.formula_search);
    };

    async searchFormulaByText(search_text) {
        await this.actionHelper.waitForSelector(this.Elements.searchButton)
        await this.actionHelper.type(this.Elements.formulaSearch, search_text);
        await this.actionHelper.click(this.Elements.searchButton);
        await this.actionHelper.customWait(2)
    };

    async selectCheckboxByVariantName(variant_name) {
        // We do not prefer xpath, but for now the containing variant card has no readable name
        await this.actionHelper.check((await this.headingName(variant_name))
            .locator('xpath=..')
            .locator('xpath=..')
            .getByRole('checkbox'));
    };

    async selectCompare() {
        await this.actionHelper.click(this.Elements.compareButton);
        // Wait for the BFF compare API call to complete
        await this.actionHelper.waitForBffResponse("formulas/compare", "POST", 200, 30000)
    };

    async compareFirstTwoFormulas() {
        await this.actionHelper.check(this.Elements.compareCheckboxes, 0);
        await this.actionHelper.check(this.Elements.compareCheckboxes, 1);
        await this.actionHelper.click(this.Elements.compareButton);
    };

    async addRepairOrder(repair_order) {
        await this.actionHelper.click(this.Elements.addRepairOrderButton);
        await this.actionHelper.waitForSelector(this.Elements.repairOrderDropdown);
        await this.actionHelper.type(this.Elements.repairOrderDropdown, repair_order);
        const options = this.page.locator('[role="option"]');
        const optionCount = await options.count();
        if (optionCount === 0) {
            await this.page.reload();
            //await this.page.keyboard.press('Escape') 
            throw new Error('No repair order options available to select.');
        }
        await this.actionHelper.click(this.page.locator('[role="option"]'));
        await this.actionHelper.click(this.Elements.attachRepairOrderButton);
    };

    async removeRepairOrder() {
        await this.actionHelper.click(this.Elements.removeRepairOrderButton);
        await this.actionHelper.click(this.Elements.unattachRepairOrderButton);
    };

    async selectDetailsByFormulaNumber(formula_number) {
        (await this.formulaVariantTile(formula_number)).click()
        await this.actionHelper.waitForSelector(this.Elements.numberBadge, 30000);
        // TO-DO Optional Wait for the BFF Formula Details API call (GET) to complete,
        // await this.page.waitForResponse(response =>
        //   response.url().includes("/formulas/") &&
        //   response.request().method() === "GET" &&
        //   response.status() === 200,
        //   { timeout: 15000 }
        // );
    };

    async selectDetailsByVariantName(variant_name) {
        (await this.headingName(variant_name)).click()
        await this.actionHelper.waitForSelector(this.Elements.ingredientList, 30000);
    };

    async formulaResultTable(data_table: DataTable) {
        await this.actionHelper.waitforLoadPage()
        await this.assertHelper.toBeVisible(await this.formulaResultsGrid());
        const data = data_table.hashes();
        for (let i = 0; i < data.length; i++) {
            //Get text for product quality, color name, oem, variant description, and coarseness
            const productQuality = await this.actionHelper.getInnerText(this.Elements.productQuality, i)
            const colorName = await this.actionHelper.getInnerText(this.Elements.colorName, i)
            const oem = await this.actionHelper.getInnerText(this.Elements.oem, i)
            const variantDescription = await this.actionHelper.getInnerText(this.Elements.variantDescription, i)
            const coarseness = await this.actionHelper.getInnerText(this.Elements.coarseness, i)
            await this.actionHelper.customWait(0.5);
            // Validate expected to actual result data
            if (data[i]["Product Quality"]) { expect(productQuality).toBe(data[i]["Product Quality"]); }
            if (data[i]["Color Name"]) { expect(colorName).toBe(data[i]["Color Name"]); }
            if (data[i]["OEM"]) { expect(oem.trim()).toBe(data[i]["OEM"]); }
            if (data[i]["Variant"]) { expect(variantDescription.trim()).toBe(data[i]["Variant"]); }
            if (data[i]["Coarseness"]) { expect(coarseness).toBe(data[i]["Coarseness"]); }
            await this.actionHelper.waitforLoadPage()
        }
    };

    async addFavorite(data_table: DataTable) {
        await this.actionHelper.waitforLoadPage()
        const data = data_table.hashes()[0];
        await this.actionHelper.type(this.page.locator('[type="text"][name="name"]'), data["Favorite Name"]);
        await this.actionHelper.click(this.page.locator(data["Category"]));
        await this.actionHelper.click(this.page.locator(data["Mix Ratio"]));
        await this.actionHelper.click(this.page.locator('[aria-label="save-as-favorite"]'))
    };

    async selectFilter(filter: string, value: string) {
        await this.actionHelper.click(this.Elements[`${filter.toLowerCase()}Filter`])
        await this.actionHelper.click(this.Elements.selectFilterValue(value));
    };

    async validateTileCount(expected_count: number) {
        const tileElements = this.Elements.formulaTile

        if ((await tileElements.count()) != expected_count) {
            throw new Error(`Number of formula tile results did not match expected value "${expected_count}"`);
        }
    };
}