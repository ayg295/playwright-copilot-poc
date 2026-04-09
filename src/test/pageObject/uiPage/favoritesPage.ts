import { expect, Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import { DataTable } from "playwright-bdd";
import AssertHelper from "../../../support/commands/assertHelper";

export default class FavoritesPage {

    constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) { }

    private Elements = {
        //Table column locators
        favoriteName: this.page.locator('.MuiDataGrid-row > [data-field="name"]'),
        quality: this.page.locator('.MuiDataGrid-row > [data-field="association.quality"]'),
        formulaNumber: this.page.locator('.MuiDataGrid-row > [data-field="association.formulaNumber"]'),
        createDate: this.page.locator('.MuiDataGrid-row > [data-field="association.createDate"]'),

        // Buttons
        favoritesTabs: this.page.locator('[type="button"][role="tab"]'), //locator

        // Inputs
        filterInput: this.page.locator('[class="MuiInputBase-input MuiOutlinedInput-input MuiInputBase-inputAdornedEnd mui-qwdxx6"]'), //locator

        // Dropdown
        categoryDropdown: this.page.locator('[class="MuiSelect-select MuiSelect-outlined MuiInputBase-input MuiOutlinedInput-input mui-mp9f0v"]'), //locator 

        // Grid
        favoritesGrid: this.page.locator('[role="grid"]'), //locator
    }

    async filterFavorites(filterText: string) {
        await this.actionHelper.type(this.Elements.filterInput, filterText);
    };

    async filterCategory(category: string) {
        await this.actionHelper.click(this.Elements.categoryDropdown);
        const options = this.page.locator(`[role="option"][data-value="${category}"]`);
        const optionCount = await options.count();
        if (optionCount === 0) {
            throw new Error('Invalid category name.');
        }
        await this.actionHelper.click(this.page.locator(`[role="option"][data-value="${category}"]`));
    }

    async validateFavoriteTableRow(dataTable: DataTable) {
        await this.actionHelper.waitforLoadPage()
        const data = dataTable.hashes();
        for (let i = 0; i < data.length; i++) {
            //Get text for favorite name, quality, formula number, created date
            const favoriteName = await this.actionHelper.getInnerText(this.Elements.favoriteName, i)
            const quality = await this.actionHelper.getInnerText(this.Elements.quality, i);
            const formulaNumber = await this.actionHelper.getInnerText(this.Elements.formulaNumber, i);
            const createDate = await this.actionHelper.getInnerText(this.Elements.createDate, i);
            await this.page.waitForTimeout(500);
            // Validate expected to actual result data
            if (data[i]["favorite Name"]) { expect.soft(favoriteName).toBe(data[i]["Favorite Name"]); }
            if (data[i]["Quality"]) { expect.soft(quality).toBe(data[i]["Quality"]); }
            if (data[i]["Formula #"]) expect.soft(formulaNumber).toBe(data[i]["Formula #"])
            if (data[i]["Date Created"]) { expect.soft(createDate).toBe(data[i]["Date Created"]); }
            await this.actionHelper.waitforLoadPage()
        }
    }

    getElements() {
        return this.Elements;
    }
}