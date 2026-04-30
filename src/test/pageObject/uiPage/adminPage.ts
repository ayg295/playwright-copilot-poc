import { expect, Page } from "@playwright/test";
import { DataTable } from "playwright-bdd";

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default class AdminPage {

    constructor(private readonly page: Page) {
    }
    readonly addHomeButton = this.page.getByRole('link', { name: 'Home' });
    readonly qualityButton = this.page.getByRole('link', { name: 'Qualities' });
    readonly qualityTable = this.page.getByRole('grid');
    readonly qualityCodeColumn = this.page.getByRole('columnheader', { name: 'Quality Code' });
    readonly qualityNameColumn = this.page.getByRole('columnheader', { name: 'Quality Name' });
    readonly lastUpdatedColumn = this.page.getByRole('columnheader', { name: 'Last Updated' });
    readonly statusColumn = this.page.getByRole('columnheader', { name: 'Status' });
    readonly nextPageButton = this.page.locator('[aria-label="Go to next page"]');
    readonly qualityRows = this.qualityTable.getByRole('rowgroup').last().getByRole('row');


    readonly qualityFilterCombobox = this.page.getByRole('combobox')
        .filter({ hasText: /show all|show active|show inactive/i });

    async validateQualityTableRow(dataTable: DataTable) {
        await expect(this.qualityTable).toBeVisible();
        const data = dataTable.hashes();
        for (let i = 0; i < data.length; i++) {
            const dataRow = this.qualityRows.nth(i);
            const cells = dataRow.getByRole('gridcell');

            if (data[i]["Quality Code"]) { await expect(cells.nth(0)).toHaveText(data[i]["Quality Code"]); }
            if (data[i]["Quality Name"]) { await expect(cells.nth(1)).toHaveText(data[i]["Quality Name"]); }
            if (data[i]["Last Updated"]) { await expect(cells.nth(2)).toHaveText(data[i]["Last Updated"]); }
            if (data[i]["Status"]) { await expect(cells.nth(3)).toHaveText(data[i]["Status"]); }
        }
    }

    async clickGoToNextPageIconButton() {
        await expect(this.nextPageButton).toBeVisible();
        await expect(this.nextPageButton).toBeEnabled();
        await this.nextPageButton.click();
    }

    async getFirstQualityCodeValue() {
        await expect(this.qualityTable).toBeVisible();
        return (await this.qualityRows.first().getByRole('gridcell').first().textContent())?.trim() ?? '';
    }

    async validateNextPageNavigationAndPagination(previousFirstQualityCode: string, expectedPageSize: number) {
        await expect(this.qualityTable).toBeVisible();

        await expect
            .poll(async () => {
                return (await this.qualityRows.first().getByRole('gridcell').first().textContent())?.trim() ?? '';
            })
            .not.toBe(previousFirstQualityCode);

        const visibleRowCount = await this.qualityRows.count();
        expect(visibleRowCount).toBeGreaterThan(0);
        expect(visibleRowCount).toBeLessThanOrEqual(expectedPageSize);
    }

    async selectQualitiesFilterOption(filterOption: string) {
        await expect(this.qualityFilterCombobox).toBeVisible();
        await this.qualityFilterCombobox.click();
        const escapedFilterOption = escapeRegex(filterOption);
        await this.page.getByRole('option', { name: new RegExp(`^${escapedFilterOption}$`, 'i') }).click();
        await expect(this.qualityFilterCombobox).toContainText(new RegExp(escapedFilterOption, 'i'));
    }

    async getVisibleQualityStatuses() {
        const rowCount = await this.qualityRows.count();
        const statuses: string[] = [];

        for (let i = 0; i < rowCount; i++) {
            const cells = this.qualityRows.nth(i).getByRole('gridcell');
            const cellCount = await cells.count();

            if (cellCount < 4) {
                continue;
            }

            const statusText = (await cells.nth(3).textContent())?.trim();
            if (statusText) {
                statuses.push(statusText);
            }
        }

        return statuses;
    }

    async validateOnlyExpectedStatusIsVisible(expectedStatus: string) {
        await expect(this.qualityTable).toBeVisible();

        const normalizedExpectedStatus = expectedStatus.replace(/\s+/g, '').toLowerCase();
        const statuses = await this.getVisibleQualityStatuses();
        expect(statuses.length).toBeGreaterThan(0);

        for (const statusText of statuses) {
            const normalizedStatusText = statusText.replace(/\s+/g, '').toLowerCase();
            expect(normalizedStatusText).toBe(normalizedExpectedStatus);
        }
    }

    async validateDefaultShowAllDisplaysActiveAndInactive() {
        await expect(this.qualityFilterCombobox).toContainText(/Show All/i);
        await expect(this.qualityTable).toBeVisible();

        const statuses = new Set<string>();
        for (const statusText of await this.getVisibleQualityStatuses()) {
            statuses.add(statusText.replace(/\s+/g, '').toLowerCase());
        }

        expect(statuses.size).toBeGreaterThan(0);

        if (statuses.has('active') && statuses.has('inactive')) {
            return;
        }

        await this.selectQualitiesFilterOption('Show Active');
        await this.validateOnlyExpectedStatusIsVisible('Active');
        await this.selectQualitiesFilterOption('Show Inactive');
        await this.validateOnlyExpectedStatusIsVisible('Inactive');
        await this.selectQualitiesFilterOption('Show All');
    }

}





