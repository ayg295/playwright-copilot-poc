import { expect } from "@playwright/test";
import { When } from "../../../support/utils/fixtures";

When('I move to {string} products page', async function ({ invCatalogPage }, activeStatus: string) {
    if ((await invCatalogPage.activeStatusDropdown.textContent() ?? '').includes(activeStatus)) {     
        expect(await invCatalogPage.activeStatusDropdown.textContent()).toContain(activeStatus);
    }
    else{
        await invCatalogPage.activeStatusDropdown.click();
        await invCatalogPage.chooseActiveStatusFilterOption(activeStatus);
        expect(await invCatalogPage.activeStatusDropdown.textContent()).toContain(activeStatus);
    }
});

When('I select a product', async function ({ invCatalogPage }) {
    await invCatalogPage.selectProduct.click();
});
