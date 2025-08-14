import { Then, When, } from "@cucumber/cucumber";
import { actionHelper, assertHelper, favoritesPage } from "../../../support/commands/getPages";


When('I should be on the Favorites page', async function () {
    await assertHelper.toBeVisible((await favoritesPage.getElements()).favoritesTabs);
})
