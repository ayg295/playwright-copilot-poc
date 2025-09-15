import { expect, Page } from "@playwright/test";
import { actionHelper, assertHelper, searchPage } from "../../commands/getPages";
import { DataTable } from "@cucumber/cucumber";

export default class SearchPage {

    constructor(private page: Page) { }

    private Elements = {
        //Locator
        formulaNumber: '.MuiDataGrid-row > [data-field="formulaNumber"]',
        colorName: '.MuiDataGrid-row > [data-field="colorName"]',
        colorCode: '.MuiDataGrid-row > [data-field="colorCode"]',
        oem: '.MuiDataGrid-row > [data-field="oem"]',
        publishedDate: '.MuiDataGrid-row > [data-field="publishedDate"]',


        // Buttons
        formulaDetailsButton: /DETAILS/i, // button
        addRepairOrderButton: 'add-repair-order', //data-testid
        removeRepairOrderButton: 'remove-repair-order', //data-testid
        attachRepairOrderButton: /Attach Repair Order/i, //button
        unattachRepairOrderButton: 'button-remove-repair-order', //data-testid
        closeFlyoutButton: '[type="button"][name="close"]', //locator
        closeCompareButton: '[type="button"][aria-label="close"]', //locator
        compareButton: /Compare/i, //button
        searchButton: /Search/i, //button
        mixABatchButton: '[aria-label="mix-a-batch"]',
        detailViewButton: '[class="MuiBox-root mui-cx1x0w"]',//'[class*=MuiSvgIcon-colorDisabled]',
        tileViewButton: '[class="MuiBox-root mui-10by22o"]',
        addFavoriteButton: /FAVORITES/i, //button

        // Inputs
        formulaSearch: '[type="text"]', //locator
        repairOrderDropdown: '[role="combobox"][type="text"]', //locator

        // Checkboxes
        compareCheckboxes: '[type="checkbox"][name="select_row"]', //locator

        // Tables
        formulaResultsGrid: '[role="grid"]', //locator
        ingredientList: '[class="gcp-ingredient-table"]', //locator

        // Headers
        formulaFlyoutHeader: '[class="FormulaDetailsFlyoutBody_formula-details-label__aDplh"]', //locator
        repairOrderHeader: 'repairOrderHeader', //data-testid
        repairOrderTitle: '[data-testid="repair-order-title"] .MuiBox-root.mui-13tqxrv',//locator
        colorNameTitle: '[class="MuiTypography-root MuiTypography-h6 mui-kqcbhx"]', //"Color Name: BARCELONA RED MET."
        // Misc
        formulaTile: '[class*=MuiCard-root]', //locator
    }

    async goto() {
        await actionHelper.navigateTo(process.env.formula_search);
    }

    async searchFormulaByText(search_text) {
        await actionHelper.enterTextByLocator(this.Elements.formulaSearch, search_text);
        await actionHelper.clickByRole('button', this.Elements.searchButton);
        await actionHelper.customWait(2)
    }

    async selectCheckboxByUFN(ufn) {
        const rowIndex = await actionHelper.getRowIndexByLocatorAndObj(this.Elements.formulaNumber, ufn);
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, rowIndex);
    }
    async selectCompare() {
        await actionHelper.clickByRole('button', this.Elements.compareButton);
        // Wait for the BFF compare API call to complete
        await this.page.waitForResponse(response =>
            response.url().includes("/api/formulas/compare") &&
            response.request().method() === "POST" &&
            response.status() === 200, { timeout: 30000 }
        );
    }

    async compareFirstTwoFormulas() {
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 0);
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 1);
        await actionHelper.clickByRole('button', this.Elements.compareButton);
    }

    async addRepairOrder(repair_order) {
        await actionHelper.clickByTestId(this.Elements.addRepairOrderButton);
        await this.page.waitForSelector(this.Elements.repairOrderDropdown);
        await actionHelper.enterTextByLocator(this.Elements.repairOrderDropdown, repair_order);
        const options = this.page.locator('[role="option"]');
        const optionCount = await options.count();
        if (optionCount === 0) {
            await this.page.reload();
            //await this.page.keyboard.press('Escape') 
            throw new Error('No repair order options available to select.');
        }
        await actionHelper.clickByLocator('[role="option"]');
        await actionHelper.clickByRole('button', this.Elements.attachRepairOrderButton);
    }

    async removeRepairOrder() {
        await actionHelper.clickByTestId(this.Elements.removeRepairOrderButton);
        await actionHelper.clickByTestId(this.Elements.unattachRepairOrderButton);
    }

    async getElements() {
        return this.Elements;
    }

    async selectDetailsByUFN(ufn) {
        await this.page.locator(`[data-id="${ufn}"]`).getByRole("button", { name: this.Elements.formulaDetailsButton }).click();
        await this.page.waitForSelector('[class="gcp-ingredient-table"]', { timeout: 30000 });
        // TO-DO Optional Wait for the BFF Formula Details API call (GET) to complete,
        // await this.page.waitForResponse(response =>
        //   response.url().includes("/formulas/") &&
        //   response.request().method() === "GET" &&
        //   response.status() === 200,
        //   { timeout: 15000 }
        // );
    }
    async formulaResultTable(data_table: DataTable) {
        await actionHelper.waitforLoadPage()
        await assertHelper.toBeVisible((await searchPage.getElements()).formulaResultsGrid);
        const data = data_table.hashes();
        for (let i = 0; i < data.length; i++) {
            //Get text for formula, color name, colorchip, oem, ufn and product
            const colorCode = await this.page.locator(this.Elements.colorCode).nth(i).innerText()
            const colorName = await this.page.locator(this.Elements.colorName).nth(i).innerText()
            const ufn = await this.page.locator(this.Elements.formulaNumber).nth(i).innerText()
            const oem = await this.page.locator(this.Elements.oem).nth(i).innerText()
            const publishedDate = await this.page.locator(this.Elements.publishedDate).nth(i).innerText()
            await this.page.waitForTimeout(500);
            console.log('[AUT]', "Actual: UFN: " + ufn + " OEM: " + oem + " Published Date: " + publishedDate)
            // Validate expected to actual result data
            if (data[i]["Color Code"]) { expect(colorCode).toBe(data[i]["Color Code"]); }
            if (data[i]["Color Name"]) { expect(colorName).toBe(data[i]["Color Name"]); }
            if (data[i]["Formula Number"]) expect(ufn).toBe(data[i]["Formula Number"])
            if (data[i]["OEM"]) { expect(oem.trim()).toBe(data[i]["OEM"]); }
            if (data[i]["Published Date"]) { expect(publishedDate).toBe(data[i]["Published Date"]); }
            await actionHelper.waitforLoadPage()
        }
    }

    async addFavorite(data_table: DataTable) {
        await actionHelper.waitforLoadPage()
        const data = data_table.hashes()[0];
        await actionHelper.enterTextByLocator('[type="text"][name="name"]', data["Favorite Name"]);
        await actionHelper.clickByText(data["Category"]);
        await actionHelper.clickByText(data["Mix Ratio"]);
        await actionHelper.clickByLocator('[aria-label="save-as-favorite"]')
    }
}