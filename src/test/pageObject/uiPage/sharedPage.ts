import { Page } from "@playwright/test";
import ActionHelper from "../../../support/commands/actionHelper";
import AssertHelper from "../../../support/commands/assertHelper";

export default class SharedPage {

    constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper) {
    }
    private Elements = {
        // Buttons
        sidebarFavoritesButton: this.page.locator('[href="/favorites"]'), //locator
        sidebarSearchButton: this.page.locator('[href="/formulas/search"]'), //locator
        sidebarMixRatioButton: this.page.locator('[href="/batch/mix-history"]'), //locator
        sidebarSettingsButton: this.page.locator('[href="/settings"]') //locator
    }

    async getElements() {
        return this.Elements;
    }
}