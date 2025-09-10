import { expect, Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";
import { DataTable } from "@cucumber/cucumber";

export default class FavoritesPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        //Table column locators
        favoriteName: '.MuiDataGrid-row > [data-field="name"]',
        quality: '.MuiDataGrid-row > [data-field="association.quality"]',
        formulaNumber: '.MuiDataGrid-row > [data-field="association.formulaNumber"]',
        createDate: '.MuiDataGrid-row > [data-field="association.createDate"]',
        
        // Buttons
        favoritesTabs: '[type="button"][role="tab"]', //locator

        // Inputs
        filterInput: '[class="MuiInputBase-input MuiOutlinedInput-input MuiInputBase-inputAdornedEnd mui-qwdxx6"]', //locator

        // Dropdown
        categoryDropdown: '[class="MuiSelect-select MuiSelect-outlined MuiInputBase-input MuiOutlinedInput-input mui-mp9f0v"]', //locator 

        // Grid
        favoritesGrid: '[role="grid"]', //locator
    }

    async filterFavorites(filter_text) {
        await actionHelper.enterTextByLocator(this.Elements.filterInput, filter_text);
    };

    async filterCategory(category) {
        await actionHelper.clickByLocator(this.Elements.categoryDropdown);
        const options = this.page.locator(`[role="option"][data-value="${category}"]`);
        const optionCount = await options.count();
        if (optionCount === 0) {
            throw new Error('Invalid category name.');
        }
        await actionHelper.clickByLocator(`[role="option"][data-value="${category}"]`);
    }

    async validateFavoriteTableRow(data_table: DataTable) {
        await actionHelper.waitforLoadPage()
        const data = data_table.hashes();
        for (let i = 0; i < data.length; i++) {
            //Get text for favorite name, quality, formula number, created date
            const favoriteName = await actionHelper.getInnerTextByLocator(this.Elements.favoriteName, i)
            const quality = await actionHelper.getInnerTextByLocator(this.Elements.quality, i);
            const formulaNumber = await actionHelper.getInnerTextByLocator(this.Elements.formulaNumber, i);
            const createDate = await actionHelper.getInnerTextByLocator(this.Elements.createDate, i);
            await this.page.waitForTimeout(500);
            // Validate expected to actual result data
            if (data[i]["favorite Name"]) { expect(favoriteName).toBe(data[i]["Favorite Name"]); }
            if (data[i]["Quality"]) { expect(quality).toBe(data[i]["Quality"]); }
            if (data[i]["Formula #"]) expect(formulaNumber).toBe(data[i]["Formula #"])
            if (data[i]["Date Created"]) { expect(createDate).toBe(data[i]["Date Created"]); }
            await actionHelper.waitforLoadPage()
        }
    }

    async getElements() {
        return this.Elements;
    }
}