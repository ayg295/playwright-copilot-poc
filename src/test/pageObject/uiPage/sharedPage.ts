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
        sidebarSettingsButton: this.page.locator('[href="/settings"]'), //locator
        sidebarMixHistoryButton: this.page.locator('[href="/batch/mix-history"]'), //locator
        sidebarReportsButton: this.page.locator('[href="/reports"]') //locator
    }

    getElements() {
        return this.Elements;
    }

    async clickSidebarIcon(iconName: string) {
        await this.actionHelper.click((this.getElements())[`sidebar${iconName.replace(/\s/g, "")}Button`]);
    }


    rowByBatchNumber(batchNumber: string) {
        return this.page
            .locator(".MuiDataGrid-row")
            .filter({
                has: this.page.locator(
                    `[data-field='batchNumber']:text-is("${batchNumber}")`,
                ),
            });
    }

    async clickRowButtonByField(
        batchNumber: string,
        fieldName: string,
    ): Promise<void> {
        const row = this.rowByBatchNumber(batchNumber);
        const normalizedFieldName = fieldName.trim().toLowerCase();

        if (normalizedFieldName === "actions") {
            await row.getByRole("button", { name: /^$/ }).click();
            return;
        }

        await row
            .getByRole("button", { name: new RegExp(`${fieldName}`, "i") })
            .click();
    }
    async clickRowIconByField(
        batchNumber: string,
        fieldName: string,
    ): Promise<void> {
        const row = this.rowByBatchNumber(batchNumber);
        const normalizedFieldName = fieldName.trim().toLowerCase();

        if (normalizedFieldName === "actions") {
            await row.getByRole("button", { name: /^$/ }).click();
            return;
        }

        await row
            .getByRole("img", { name: new RegExp(`${fieldName}`, "i") })
            .click();
    }



}