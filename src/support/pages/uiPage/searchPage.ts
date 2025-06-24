import { type Locator, expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { assertPage, wrapperPage } from "../basePage";
import PlaywrightWrapper from "../../wrapper/actionHelper";
import chalk from "chalk";


export default class SearchPage extends PlaywrightWrapper {

    readonly page: Page;
    readonly formulaSearch: Locator;
    readonly searchButton: Locator;
    readonly formulaResultsGrid: Locator;
    readonly compareCheckboxes: Locator;
    readonly compareButton: Locator;

    constructor(page: Page) {
        super(page)
        this.page = page;
        this.formulaSearch = page.locator("#«Rcqdahtrlb»");
        this.searchButton = page.locator('button', { hasText: "Search" });
        this.searchButton =  page.getByRole('button', { name: "Search" });
        this.formulaResultsGrid = page.getByRole('grid');
        this.compareCheckboxes = page.locator('[type="checkbox"][name="select_row"]');
        this.compareButton = page.getByRole('button', { name: 'Compare' });
    }

    async goto() {
        await this.navigateTo(process.env.formula_search);
    }

    async searchFormulaByText(search_text) {
        await this.formulaSearch.fill(search_text);
        await this.searchButton.click();
    }

    async compareFirstTwoFormulas() {
        await this.compareCheckboxes.first().click()
        await this.compareCheckboxes.locator('nth=1').click()
        await this.compareButton.click()
    }

}