import { type Locator, expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { assertHelper, actionHelper } from "../basePage";
import PlaywrightWrapper from "../../wrapper/actionHelper";
import chalk from "chalk";

export default class SearchPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        // Buttons
        addRepairOrderButton: 'add-repair-order', //data-testid
        removeRepairOrderButton: 'remove-repair-order', //data-testid
        attachRepairOrderButton: 'Attach Repair Order', //text
        unattachRepairOrderButton: 'button-remove-repair-order', //data-testid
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
        repairOrderHeader: 'repair-order-title', //data-testid

        // Misc
        formulaTile: '[class*=MuiCard-root]', //locator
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
        await actionHelper.clickByTestId(this.Elements.addRepairOrderButton);
        await actionHelper.enterTextByLocator(this.Elements.repairOrderDropdown, repair_order);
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
}
