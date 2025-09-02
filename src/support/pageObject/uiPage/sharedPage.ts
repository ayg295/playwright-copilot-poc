import { Page } from "@playwright/test";
import { actionHelper } from "../../commands/getPages";

export default class SharedPage {
 
    constructor(private page: Page) { }
 
    private Elements = {
        // Buttons
        sidebarFavoritesButton: '[href="/favorites"]', //locator
        sidebarSearchButton: '[href="/formulas/search"]', //locator
        sidebarMixratioButton: '[href="/batch/mix-history"]', //locator
        sidebarSettingsButton: '[href="/settings"]' //locator
    }

    async getElements() {
        return this.Elements;
    }
}