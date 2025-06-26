import { type Locator, expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { assertHelper, actionHelper } from "../basePage";
import PlaywrightWrapper from "../../wrapper/actionHelper";
import chalk from "chalk";

export default class SearchPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        formulaSearch: "#«Rcqdahtrlb»", //id
        searchButton: "Search", //text
        searchButtonRole: "Search", //text
        formulaResultsGrid: '[class="MuiDataGrid-main mui-1f0pawm"]', //if role grid
        compareCheckboxes: '[type="checkbox"][name="select_row"]', //locator
        compareButton: 'Compare' //text
    }
 
    async goto() {
        await actionHelper.navigateTo(process.env.formula_search);
    }
 
    async searchFormulaByText(search_text) {
        await actionHelper.enterTextByLocator(this.Elements.formulaSearch, search_text)
        await actionHelper.clickByRole('button', this.Elements.searchButton)
    }
 
    async compareFirstTwoFormulas() {
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 0)
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 1)
        await actionHelper.clickByRole('button', this.Elements.compareButton);
    }

    async getElements() {
        return this.Elements;
    }
}