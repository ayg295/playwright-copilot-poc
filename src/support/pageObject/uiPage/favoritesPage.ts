import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";

export default class FavoritesPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        // Buttons
        favoritesTabs: '[type="button"][role="tab"]', //locator
    }

    async getElements() {
        return this.Elements;
    }
}