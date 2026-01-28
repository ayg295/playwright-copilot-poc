import { Then, When } from "../../../support/utils/fixtures";


Then('I search for {string}', async function ({ searchPage }, search_text) {
    await searchPage.searchFormulaByText(search_text);
});

Then('the formula results should be displayed', async function ({ searchPage }, data) {
    await searchPage.formulaResultTable(data);
});

When('I select formula number {string} from the result', async function ({ searchPage }, formula_number) {
    await searchPage.selectDetailsByFormulaNumber(formula_number);
});

Then('the formula flyout should be displayed', async function ({ searchPage, assertHelper }) {
    // The following assertion checks for the presence of the Formula Details flyout container
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList);
});

Then('I should see {string} on Formula flyout', async function ({ searchPage, assertHelper }, color_name) {
    await assertHelper.toHaveText((await searchPage.getElements()).colorNameTitle, color_name);
});

When('I close the flyout', async function ({ searchPage, actionHelper }) {
    await actionHelper.click((await searchPage.getElements()).closeFlyoutButton);
});

When('I close the compare formula modal', async function ({ actionHelper, searchPage }) {
    await actionHelper.click((await searchPage.getElements()).closeCompareButton);
});

When('I compare the first two formulas', async function ({ searchPage }) {
    await searchPage.compareFirstTwoFormulas();
});

When('I compare the formulas {string} {string}', async function ({ searchPage }, color_name1, color_name2) {
    await searchPage.selectCheckboxByColorName(color_name1);
    await searchPage.selectCheckboxByColorName(color_name2);
    await searchPage.selectCompare();
});

When('I select checkbox for {string} formula', async function ({ searchPage }, color_name) {
    await searchPage.selectCheckboxByColorName(color_name);
});

When('I select compare formula', async function ({ searchPage }) {
    await searchPage.selectCompare();
});

Then('I click on {string} {string} for batch', async function ({ actionHelper, createBatchPage }, button, role) {
    await actionHelper.click(role, await createBatchPage.getElements()[button]);
});

Then('the compare formula modal should be displayed', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 0, 30000);
    await assertHelper.toBeVisible((await searchPage.getElements()).ingredientList, 1);
});

When('I add the repair order {string} from the header', async function ({ searchPage }, repair_order) {
    await searchPage.addRepairOrder(repair_order);
});

Then('I select Mix Batch button on first formula', async function ({ actionHelper, searchPage }) {
    await actionHelper.click((await searchPage.getElements()).mixABatchButton, 0);
});

Then('I select Formula Result {string}', async function ({ actionHelper, searchPage }, viewType) {
    if (viewType === 'Tile View') {
        await actionHelper.click((await searchPage.getElements()).tileViewButton);
    } else if (viewType === 'Detail View') {
        await actionHelper.click((await searchPage.getElements()).detailViewButton);
    }
});

Then('the tile view should be displayed', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeVisible((await searchPage.getElements()).formulaTile);
});

Then('I should see {string} in the repair order header', async function ({ assertHelper, searchPage }, order_text) {
    await assertHelper.containsText((await searchPage.getElements()).repairOrderTitle, order_text)
});

Then('I should see {string} in the mobile repair order header', async function ({ assertHelper, searchPage }, order_text) {
    await assertHelper.containsText((await searchPage.getElements()).repairOrderTitleMobile, order_text)
});

Then('I remove the repair order', async function ({ searchPage }) {
    await searchPage.removeRepairOrder();
});

When("I click Add to Favorites", async function ({ actionHelper, searchPage }) {
    await actionHelper.click((await searchPage.getElements()).addFavoriteButton);
});

When('I add the favorite with the following details', async function ({ searchPage }, data) {
    await searchPage.addFavorite(data);
});

Then('the favorite should be successfully added', async function ({ assertHelper, page }) {
    await assertHelper.isVisible(page.getByText('Saved to Favorites!'));
});

When('I click the See All Favorites button', async function ({ assertHelper, actionHelper, searchPage, page }) {
    await assertHelper.isVisible(page.getByRole('button', { name: 'SEE ALL FAVORITES' }));
    await actionHelper.click(page.getByRole('button', { name: 'SEE ALL FAVORITES' }));
});

When('I select filter {string} with value {string}', async function ({ searchPage }, filter, value) {
    await searchPage.selectFilter(filter, value);
});

Then('there should be {int} formula tiles present in the results', async function ({ searchPage }, expected_count) {
    await searchPage.validateTileCount(expected_count);
});

Then('the search button should be disabled', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeDisabled((await searchPage.getElements()).searchButton);
});

Then('the variant picker should be displayed', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeVisible((await searchPage.getElements()).variantPicker);
});

Then('the variant picker key should be displayed', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeVisible((await searchPage.getElements()).variantKeyDialog);
});

Then('the mobile variant picker key should be displayed', async function ({ assertHelper, searchPage }) {
    await assertHelper.toBeVisible((await searchPage.getElements()).variantKeyDialogMobile);
});

When('I click the variant picker key link', async function ({ searchPage }) {
    (await searchPage.getElements()).variantKeyButton.click();
});
