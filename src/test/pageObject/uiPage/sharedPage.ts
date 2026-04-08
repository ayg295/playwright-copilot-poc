import { expect, Locator, Page } from "@playwright/test";

export default class SharedPage {

    constructor(private page: Page) { }

    // Sidebar Buttons
    private readonly sidebarButtons: Record<string, Locator> = {
        'favorites': this.page.getByRole('link', { name: /favorites/i }),
        'search': this.page.getByRole('link', { name: /search/i }),
        'settings': this.page.getByRole('link', { name: /settings/i }),
        'mixhistory': this.page.getByRole('link', { name: /mix history/i }),
    };

    async clickSidebarIcon(iconName: string) {
        const locator = this.sidebarButtons[iconName.replace(/\s/g, '').toLowerCase()];
        if (!locator) {
            throw new Error(`Unknown sidebar icon: "${iconName}". Valid: ${Object.keys(this.sidebarButtons).join(', ')}`);
        }
        await locator.click({ timeout: 15000 });
    }

    async assertSidebarIconVisible(iconName: string) {
        const locator = this.sidebarButtons[iconName.replace(/\s/g, '').toLowerCase()];
        if (!locator) {
            throw new Error(`Unknown sidebar icon: "${iconName}". Valid: ${Object.keys(this.sidebarButtons).join(', ')}`);
        }
        await expect(locator).toBeVisible();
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