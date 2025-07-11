import { type Locator, expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { assertHelper, actionHelper } from "../basePage";
import PlaywrightWrapper from "../../wrapper/actionHelper";
import chalk from "chalk";

export default class SearchPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        // Buttons
        addRepairOrderButton: '[data-testid="add-repair-order"]', //locator
        attachRepairOrderButton: 'Attach Repair Order', //text
        closeFlyoutButton: '[type="button"][name="close"]', //locator
        compareButton: 'Compare', //text
        searchButton: "Search", //text
        mixABatchButton: '[aria-label="mix-a-batch"]',
        viewToggleButton: '[class*=MuiSvgIcon-colorDisabled]',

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
    }
 
    async goto() {
        await actionHelper.navigateTo(process.env.formula_search);
    }
 
    async searchFormulaByText(search_text) {
        await actionHelper.enterTextByLocator(this.Elements.formulaSearch, search_text);
        await actionHelper.clickByRole('button', this.Elements.searchButton);
    }
 
    async compareFirstTwoFormulas() {
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 0);
        await actionHelper.checkByLocator(this.Elements.compareCheckboxes, 1);
        await actionHelper.clickByRole('button', this.Elements.compareButton);
    }

    async addRepairOrder(repair_order) {
        await actionHelper.clickByLocator(this.Elements.addRepairOrderButton);
        await actionHelper.enterTextByLocator(this.Elements.repairOrderDropdown, repair_order);
        await actionHelper.clickByLocator('[role="option"]');
        await actionHelper.clickByRole('button', this.Elements.attachRepairOrderButton);
    }

    async getElements() {
        return this.Elements;
    }
}
