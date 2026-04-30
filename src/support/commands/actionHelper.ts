/**
 * ActionHelper - Playwright Utility Class for Page Objects & Steps
 *
 * Provides reusable, Locator-based utilities that accept runtime parameters.
 * Methods here take a Locator argument, making them page-object utilities
 * rather than generic step definitions (which resolve locators internally).
 *
 * ACTIVELY USED:
 * - waitForBffResponse()         → formulaSearchPage
 * - downloadFile / verifyFileExists / verifyColumnHeaders → genericSteps
 * - closeExtraTabs()             → genericSteps
 *
 * KEPT FOR FUTURE USE (no current callers):
 * - checkAll / uncheckAll / checkFirstN → bulk checkbox operations
 * - switchTabByIndex / closeTabByIndex → tab management
 * - uploadFile()                 → file input with optional UI verification
 * - validatePdfContentViaFilepath / getPdfContentFromApi → PDF assertions
 * - getAndStoreTokenUI()         → session storage token capture
 * - waitForBffAndNavigate()      → BFF response + navigation combo
 * - clickAndCaptureNewPage()     → popup/new-window capture
 */

import { Page, Locator, expect } from '@playwright/test';
import { performance } from 'perf_hooks';
import pdfParse from 'pdf-parse';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';
import { storeResponse } from './JsonHelper';
import { DataTable } from 'playwright-bdd';

export default class ActionHelper {

    constructor(private readonly page: Page) { }

    private readonly ordinalMap: Record<string, number> = { first: 0, second: 1, third: 2, fourth: 3, fifth: 4, sixth: 5, seventh: 6, eighth: 7, ninth: 8, tenth: 9 };

    public getIndexFromPosition(position: string): number {
        const index = this.ordinalMap[position.toLowerCase()];
        if (index === undefined) throw new Error(`Unknown position: "${position}". Expected: first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth`);
        return index;
    }

    /**
     * Verifies table column headers from a Gherkin DataTable.
     * @param locator - Required when strictOrder is true (positional check via nth).
     * @param options.strictOrder - If true, validates exact position. If false (default), validates semantic existence via ARIA role.
     */
    async verifyColumnHeaders(dataTable: DataTable, options: { locator?: Locator; strictOrder?: boolean; timeout?: number } = {}): Promise<void> {
        const { strictOrder = false, timeout = 20000, locator } = options;
        const expectedHeaders = dataTable.hashes();

        if (strictOrder && !locator) {
            throw new Error('verifyColumnHeaders: locator is required when strictOrder is true.');
        }

        for (let i = 0; i < expectedHeaders.length; i++) {
            const headerText = expectedHeaders[i]["Header"];

            if (strictOrder) {
                await expect(locator!.nth(i)).toHaveText(headerText, { timeout });
            } else {
                const header = this.page.getByRole('columnheader', { name: headerText, exact: true });
                await expect(header).toBeVisible({ timeout });
            }
            process.stdout.write(`Verified header: "${headerText}" (strict: ${strictOrder})\n`);
        }
    }


    // ==================== CHECKBOX ACTIONS ====================

    /** Checks all matching checkboxes (idempotent - skips already checked). */
    async checkAll(locator: Locator, timeout = 20000): Promise<void> {
        const checkboxes = await locator.all();
        for (const checkbox of checkboxes) {
            await checkbox.check({ timeout });
        }
    }

    /** Unchecks all matching checkboxes. */
    async uncheckAll(locator: Locator, timeout = 20000): Promise<void> {
        const checkboxes = await locator.all();
        for (const checkbox of checkboxes) {
            await checkbox.uncheck({ timeout });
        }
    }

    /** Checks the first N checkboxes. */
    async checkFirstN(locator: Locator, count: number, timeout = 20000): Promise<void> {
        await locator.first().waitFor({ state: 'visible', timeout });
        for (let i = 0; i < count; i++) {
            await locator.nth(i).check({ timeout });
            process.stdout.write(`Checked checkbox at index ${i}\n`);
        }
    }

    // ==================== TABLE OPERATIONS ====================

    /**
     * Converts human-readable column name to data-field format.
     * e.g. "Batch Number" → "batchNumber", "Color Name" → "colorName"
     * Pass-through for already-formatted fields (e.g. "metaData.colorName", "batchNumber").
     */
    private toDataField(columnName: string): string {
        // If no spaces, assume it's already formatted (e.g. "batchNumber", "metaData.colorName")
        if (!columnName.includes(' ')) return columnName;
        return columnName
            .split(' ')
            .map((word, i) => i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join('');
    }

    /** UNIVERSAL ROW LOCATOR. Accepts human-readable column names (e.g. "Batch Number"). */
    rowByValue(columnName: string, value: string): Locator {
        const columnField = this.toDataField(columnName);
        return this.page.locator(".MuiDataGrid-row").filter({
            has: this.page.locator(`[data-field='${columnField}']`).getByText(value, { exact: true }),
        });
    }

    async clickElementInRow(
        columnName: string,
        value: string,
        targetName: string,
        type: 'button' | 'img' | 'link' = 'button'
    ): Promise<void> {
        const row = this.rowByValue(columnName, value);
        await expect(row).toBeVisible();
        const nameMatcher = targetName.trim().toLowerCase() === "actions"
            ? /^$/
            : new RegExp(targetName, "i");
        process.stdout.write(`Clicking ${type} '${targetName}' in row where ${columnName} is '${value}'\n`);
        await row.getByRole(type, { name: nameMatcher }).click();
    }

    async verifyRowExists(columnName: string, value: string, timeout = 20000): Promise<void> {
        await expect(this.rowByValue(columnName, value)).toBeVisible({ timeout });
        process.stdout.write(`Verified: Row with ${columnName} '${value}' is visible.\n`);
    }

    async verifyRowNotPresent(columnName: string, value: string, timeout = 20000): Promise<void> {
        await expect(this.rowByValue(columnName, value)).not.toBeVisible({ timeout });
        process.stdout.write(`Verified: Row with ${columnName} '${value}' is not present.\n`);
    }

    async clickNextUntilValueFound(
        columnName: string,
        value: string,
        nextButton: Locator,
        maxPages = 50
    ): Promise<boolean> {
        const targetRow = this.rowByValue(columnName, value);
        for (let pageNum = 0; pageNum < maxPages; pageNum++) {
            if (await targetRow.isVisible()) {
                process.stdout.write(`Found ${columnName} '${value}' on page ${pageNum + 1}.\n`);
                await targetRow.click();
                return true;
            }
            if (!(await nextButton.isEnabled())) break;
            await nextButton.click();
            await this.page.waitForLoadState('load');
        }
        return false;
    }

    // ==================== TAB MANAGEMENT ====================

    /** Switches to tab by index. */
    async switchTabByIndex(tabIndex: number): Promise<Page> {
        const pages = this.page.context().pages();
        if (!pages[tabIndex]) {
            const count = pages.length;
            throw new Error(`Failed to switch: Tab index ${tabIndex} does not exist. Total tabs: ${count}`);
        }
        const targetPage = pages[tabIndex];
        await targetPage.bringToFront();
        const title = await targetPage.title();
        process.stdout.write(`Switched to tab [${tabIndex}]: "${title}"\n`);
        return targetPage;
    }

    /** Closes tab by index. */
    async closeTabByIndex(tabIndex: number): Promise<void> {
        const pages = this.page.context().pages();
        if (!pages[tabIndex]) {
            process.stderr.write(`No tab found at index ${tabIndex}. Skipping close.\n`);
            return;
        }
        if (pages.length > 1) {
            const title = await pages[tabIndex].title();
            process.stdout.write(`Closing tab [${tabIndex}]: ${title}\n`);
            await pages[tabIndex].close();
        }
    }

    /** Closes all tabs except main (index 0). */
    async closeExtraTabs(): Promise<void> {
        const pages = this.page.context().pages();
        if (pages.length > 1) {
            process.stdout.write(`Closing ${pages.length - 1} extra tabs.\n`);
            await Promise.all(pages.slice(1).map(tab => tab.close()));
            await pages[0].bringToFront();
        }
    }

    /**
     * Clicks a trigger element and captures the resulting popup window.
     * Use with the generic step: Then I should see a new window with {string} title
     */
    async clickAndCaptureNewPage(trigger: Locator): Promise<Page> {
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            trigger.click()
        ]);
        return newPage;
    }

    // ==================== FILE OPERATIONS ====================

    /** Downloads file and returns full file path. */
    async downloadFile(selector: Locator, timeout = 220000): Promise<string> {
        const [download] = await Promise.all([
            this.page.waitForEvent('download', { timeout }),
            selector.click(),
        ]);
        const filePath = path.join('downloads', download.suggestedFilename());
        await download.saveAs(filePath);
        process.stdout.write(`Downloaded file: ${filePath}\n`);
        return filePath;
    }

    /** Verifies file exists (accepts full path from downloadFile). */
    async verifyFileExists(filePath: string): Promise<void> {
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        process.stdout.write(`File found: ${filePath}\n`);
    }

    /** Uploads file and verifies filename in UI. */
    async uploadFile(filePath: string, verifyLocator?: Locator): Promise<void> {
        await this.page.setInputFiles('input[type="file"]', filePath);
        if (verifyLocator) {
            const fileName = path.basename(filePath);
            await expect(verifyLocator).toContainText(fileName);
        }
    }

    /** Validates PDF content contains expected text. */
    async validatePdfContentViaFilepath(pdfPath: string, expectedText: string): Promise<boolean> {
        const data = await pdfParse(fs.readFileSync(pdfPath));
        return data.text.includes(expectedText);
    }

    /** Gets PDF content from API response. */
    async getPdfContentFromApi(apiEndpoint: string, method = 'GET', statusCode = 200): Promise<pdfParse.Result> {
        const pdfBuffer = await this.waitForBffResponse(apiEndpoint, method, statusCode, 20000) as Buffer;
        try {
            const data = await pdfParse(pdfBuffer);
            process.stdout.write(`Successfully parsed PDF from ${apiEndpoint}. Characters: ${data.text.length}\n`);
            return data;
        } catch (e) {
            const message = e instanceof Error ? e.message : String(e);
            throw new Error(`Failed to parse PDF content from ${apiEndpoint}: ${message}`);
        }
    }

    // ==================== STORAGE ====================

    /** Gets token from session storage and stores in file. */
    async getAndStoreTokenUI(key: string, fileName: string, property = 'token'): Promise<void> {
        const token = await this.page.evaluate((k) => sessionStorage.getItem(k), key);
        await storeResponse(property, fileName, token);
    }

    // ==================== BFF/API RESPONSE TRACKING ====================

    /** 
     * Waits for BFF API response and returns data.
     * Auto-detects Content-Type: JSON, PDF/binary, or text.
     */
    async waitForBffResponse(endpoint: string, method = 'POST', statusCode = 200, timeout = 30000): Promise<unknown> {
        const start = performance.now();
        const response = await this.page.waitForResponse(
            (res) => res.url().includes(`api/${endpoint}`) && res.request().method() === method,
            { timeout }
        );

        const duration = (performance.now() - start).toFixed(2);
        const status = response.status();
        if (status !== statusCode) {
            const body = await response.text().catch(() => 'No Body');
            process.stdout.write(`${chalk.red(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
            throw new Error(`API returned ${status}, expected ${statusCode}. Response: ${body}`);
        }

        process.stdout.write(`${chalk.green(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
        const contentType = response.headers()['content-type'] || '';
        if (contentType.includes('application/json')) {
            return response.json();
        }
        if (contentType.includes('application/pdf') || contentType.includes('application/octet-stream')) {
            return response.body();
        }
        return response.text();
    }

    /** Waits for BFF response while navigating. */
    async waitForBffAndNavigate(endpoint: string, url: string, method = 'POST', statusCode = 200, timeout = 20000): Promise<unknown> {
        const start = performance.now();
        const responsePromise = this.page.waitForResponse(
            (res) => res.url().includes(`api/${endpoint}`) &&
                res.request().method() === method &&
                res.status() === statusCode,
            { timeout }
        );
        await this.page.goto(url);
        const response = await responsePromise;
        const duration = (performance.now() - start).toFixed(2);
        process.stdout.write(`${chalk.green(`${method} ${endpoint} [${response.status()}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
        return response.json();
    }

}