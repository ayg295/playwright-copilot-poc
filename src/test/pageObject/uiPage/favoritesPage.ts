import { expect, Page } from "@playwright/test";
import { DataTable } from "playwright-bdd";

export default class FavoritesPage {

    constructor(private readonly page: Page) { }

    
        //Table column locators
        readonly favoriteName= this.page.locator('.MuiDataGrid-row > [data-field="name"]');
        readonly quality= this.page.locator('.MuiDataGrid-row > [data-field="association.quality"]');
        readonly formulaNumber= this.page.locator('.MuiDataGrid-row > [data-field="association.formulaNumber"]');
        readonly createDate= this.page.locator('.MuiDataGrid-row > [data-field="association.createDate"]');

        // Buttons
        readonly favoritesTabs= this.page.getByRole('button',{name: /org favorites/i}); //locator

        // Inputs
        readonly filterInput= this.page.getByRole('textbox', { name: ''}); //create a bug card to name the field

        // Dropdown
        readonly categoryDropdown= this.page.getByRole('combobox', { name: ''}); //create a bug card to name the field

        // Grid
        readonly favoritesGrid= this.page.locator('[role="grid"]'); //locator
    
    async filterCategory(category: string) {
        await this.categoryDropdown.click();
        const filterOption = this.page.getByRole('option', { name: new RegExp(category, 'i')}) 
        await filterOption.click();
    }

    async validateFavoriteTableRow(dataTable: DataTable) {
        const data = dataTable.hashes();
        for (let i = 0; i < data.length; i++) {
            //Get text for favorite name, quality, formula number, created date
            const favoriteName = await this.favoriteName.nth(i).innerText();
            const quality = await this.quality.nth(i).innerText();
            const formulaNumber = await this.formulaNumber.nth(i).innerText();
            const createDate = await this.createDate.nth(i).innerText();
            await this.page.waitForTimeout(500);
            // Validate expected to actual result data
            if (data[i]["Favorite Name"]) { expect.soft(favoriteName).toBe(data[i]["Favorite Name"]); }
            if (data[i]["Quality"]) { expect.soft(quality).toBe(data[i]["Quality"]); }
            if (data[i]["Formula #"]) expect.soft(formulaNumber).toBe(data[i]["Formula #"])
            if (data[i]["Date Created"]) { expect.soft(createDate).toBe(data[i]["Date Created"]); }
        }
    }

}