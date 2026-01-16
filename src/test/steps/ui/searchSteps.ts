import { Then, When, } from "@cucumber/cucumber";
import { actionHelper, assertHelper, createBatchPage, searchPage } from "../../../support/commands/getPages";


Then('I search for {string}', async function (search_text) {
    await searchPage.searchFormulaByText(search_text);
});

Then('the formula results should be displayed', async function (data) {
    await searchPage.formulaResultTable(data);
});

When('I select formula number {string} from the result', async function (formula_number) {
    await searchPage.selectDetailsByUFN(formula_number);
});

Then('the formula flyout should be displayed', async function () {
    // The following assertion checks for the presence of the Formula Details flyout container
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList);
});

Then('I should see {string} on Formula flyout', async function (color_name) {
    await assertHelper.toHaveText((await searchPage.getElements()).colorNameTitle, color_name);
});

When('I close the flyout', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).closeFlyoutButton);
});

When('I close the compare formula modal', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).closeCompareButton);
});

When('I compare the first two formulas', async function () {
    await searchPage.compareFirstTwoFormulas();
});

When('I compare the formulas {string} {string}', async function (color_name1, color_name2) {
    await searchPage.selectCheckboxByColorName(color_name1);
    await searchPage.selectCheckboxByColorName(color_name2);
    await searchPage.selectCompare();
});

When('I select checkbox for {string} formula', async function (color_name) {
    await searchPage.selectCheckboxByColorName(color_name);
});

When('I select compare formula', async function () {
    await searchPage.selectCompare();
});

Then('I click on {string} {string} for batch', async function (button, role) {
    await actionHelper.clickByRole(role, await createBatchPage.getElements()[button]);
});

Then('the compare formula modal should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 0, 30000);
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 1);
});

When('I add the repair order {string} from the header', async function (repair_order) {
    await searchPage.addRepairOrder(repair_order);
});

Then('I select Mix Batch button on first formula', async function () {
    await actionHelper.clickByLocator((await searchPage.getElements()).mixABatchButton, 0);
});

Then('I select Formula Result {string}', async function (viewType) {
    if (viewType === 'Tile View') {
        await actionHelper.clickByLocator((await searchPage.getElements()).tileViewButton);
    } else if (viewType === 'Detail View') {
        await actionHelper.clickByLocator((await searchPage.getElements()).detailViewButton);
    }
});

Then('the tile view should be displayed', async function () {
    await assertHelper.toBeVisible((await searchPage.getElements()).formulaTile);
});

Then('I should see {string} in the repair order header', async function (order_text) {
    await assertHelper.toContainByLocator((await searchPage.getElements()).repairOrderTitle, order_text)
});

Then('I should see {string} in the mobile repair order header', async function (order_text) {
    await assertHelper.toContainByLocator((await searchPage.getElements()).repairOrderTitleMobile, order_text)
});

Then('I remove the repair order', async function () {
    await searchPage.removeRepairOrder();
});

When("I click Add to Favorites", async function () {
    await actionHelper.clickByRole('button', (await searchPage.getElements()).addFavoriteButton);
});

When ('I add the favorite with the following details', async function (data) {
    await searchPage.addFavorite(data);
});

Then ('the favorite should be successfully added', async function () {
    await assertHelper.isVisibleByText('Saved to Favorites!');
});

When ('I click the See All Favorites button', async function () {
    await assertHelper.isVisibleByRole('button', 'SEE ALL FAVORITES');
    await actionHelper.clickByRole('button', 'SEE ALL FAVORITES');
});

When('I select formula number {string} from the tile results', async function (formula_number) {
    await searchPage.selectDetailsByUfnTile(formula_number);
});

When('I select filter {string} with value {string}', async function (filter, value) {
    await searchPage.selectFilter(filter, value);
});

Then('there should be {int} formula tiles present in the results', async function(expected_count) {
    await searchPage.validateTileCount(expected_count);
});