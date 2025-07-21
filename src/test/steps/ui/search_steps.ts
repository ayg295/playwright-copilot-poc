import { Given, Then, When, } from "@cucumber/cucumber";
import { assertHelper, loginPage, actionHelper, searchPage, createBatchPage } from "../../../support/pages/basePage";
import { expect } from "@playwright/test";
import { assert } from "console";


When('I visit the formula search page', async function () {
    await searchPage.goto();
})

Then('I search for {string}', async function (search_text) {
    await searchPage.searchFormulaByText(search_text);
});

Then('the formula results should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).formulaResultsGrid);
});

When('I click on the result with formula number {string}', async function (formula_number) {
    await actionHelper.clickByLocator(`[role="gridcell"][title="${formula_number}"]`);
});

Then('the formula flyout should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).formulaFlyoutHeader, undefined, 30_000);
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList);
});

When('I close the flyout', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).closeFlyoutButton);
});

When('I compare the first two formulas', async function () {
    await searchPage.compareFirstTwoFormulas();
});

Then('I click on {string} {string} for batch', async function ( button, role) {
  await actionHelper.clickByRole(role, await createBatchPage.getElements()[button]);
});

Then('the compare formula modal should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 0, 30_000);
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 1);
});

When('I add the repair order {string} from the header', async function (repair_order) {
    await searchPage.addRepairOrder(repair_order);
});

Then('I select Mix Batch button on first formula', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).mixABatchButton, 0); 
});

Then('I click the formula results view toggle', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).viewToggleButton);
    await actionHelper.forceWait(500)
});

Then('the tile view should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).formulaTile);
});

Then('{string} should be displayed in the repair order header', async function (order_text) {
    await assertHelper.toHaveTextByTestId((await searchPage.getElements()).repairOrderHeader, order_text)
});

Then('I remove the repair order', async function () {
    await searchPage.removeRepairOrder();
});