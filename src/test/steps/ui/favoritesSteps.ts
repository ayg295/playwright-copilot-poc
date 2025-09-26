import { Then, When, } from "@cucumber/cucumber";
import { actionHelper, assertHelper, favoritesPage, searchPage } from "../../../support/commands/getPages";
import { assert } from "console";


When('I should be on the Favorites page', async function () {
    await assertHelper.toBeVisible((await favoritesPage.getElements()).favoritesTabs);
});

When('I click the My Favorites tab', async function () {
    await actionHelper.clickByLocator((await favoritesPage.getElements()).favoritesTabs, 1);
});

Then ('the favorites table should be displayed', async function () {
    await assertHelper.toBeVisible((await favoritesPage.getElements()).favoritesGrid);
});

When ('I enter {string} into the favorite name filter', async function (filter_text) {
    await favoritesPage.filterFavorites(filter_text);
});

When ('the formula favorite should be present in the results', async function (data) {
    await favoritesPage.validateFavoriteTableRow(data);
});

When ('I filter the favorites by the {string} category', async function (category) {
    await favoritesPage.filterCategory(category);
});

Then ('the favorite filter results should be empty', async function () {
    await assertHelper.isVisibleByText('No rows');
});