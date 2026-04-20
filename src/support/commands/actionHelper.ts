/**
 * ActionHelper - Playwright Utility Class for Page Objects & Steps
 *
 * Provides reusable, Locator-based utilities that accept runtime parameters.
 * Methods here take a Locator argument, making them page-object utilities
 * rather than generic step definitions (which resolve locators internally).
 *
 * ACTIVELY USED:
 * - getRowIndexOfAnyObj()        → createBatchPage (5 call sites)
 * - waitForBffResponse()         → formulaSearchPage
 * - downloadFile / verifyFileExists / verifyColumnHeaders → genericSteps
 * - closeExtraTabs()             → genericSteps
 *
 * KEPT FOR FUTURE USE (no current callers):
 * - selectDropdownOption()       → keyboard-based dropdown navigation
 * - checkAll / uncheckAll / checkFirstN → bulk checkbox operations
 * - clickCellExact()             → table cell click by text
 * - verifyObjNotPresentInColumn / verifyObjPresentInColumn → column assertions
 * - clickNextUntilFound()        → paginated table search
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

    constructor(private page: Page) { }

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
            process.stdout.write(`[AUT] Verified header: "${headerText}" (strict: ${strictOrder})\n`);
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
            process.stdout.write(`[AUT] Checked checkbox at index ${i}\n`);
        }
    }

    // ==================== TABLE OPERATIONS ====================

    /**
     * Finds cell index with exact text match using efficient browser evaluation.
     * Handles &nbsp; and trims whitespace for reliable matching.
     * Returns -1 if no cells exist or text not found (never throws).
     */
    private async findCellIndexByText(selector: Locator, text: string, timeout = 20000): Promise<number> {
        try {
            await selector.first().waitFor({ state: 'visible', timeout });
        } catch {
            return -1; // No cells visible within timeout
        }
        return selector.evaluateAll((cells, targetText) => {
            return cells.findIndex(cell => {
                const cleanText = (cell.textContent || '').replace(/\u00a0/g, ' ').trim();
                return cleanText === targetText;
            });
        }, text);
    }

    /** Clicks table cell with exact text match. */
    async clickCellExact(selector: Locator, text: string, timeout = 20000): Promise<void> {
        const index = await this.findCellIndexByText(selector, text, timeout);
        if (index === -1) {
            const count = await selector.count();
            throw new Error(`Cell '${text}' not found in table (searched ${count} cells).`);
        }
        process.stdout.write(`[AUT] Found matching cell at index ${index}: ${text}\n`);
        await selector.nth(index).click({ timeout });
    }


    /** Returns row index of cell with exact text match. */
    async getRowIndexOfAnyObj(selector: Locator, obj: string, timeout = 20000): Promise<number> {
        const index = await this.findCellIndexByText(selector, obj, timeout);
        if (index === -1) {
            const count = await selector.count();
            throw new Error(`[AUT] Object '${obj}' not found in table (searched ${count} cells).`);
        }
        process.stdout.write(`[AUT] Found matching cell at index ${index}: ${obj}\n`);
        return index;
    }

    /** Verifies text is NOT present in column (exact match). */
    async verifyObjNotPresentInColumn(selector: Locator, text: string, timeout = 20000): Promise<void> {
        const index = await this.findCellIndexByText(selector, text, timeout);
        if (index !== -1) {
            throw new Error(`Text '${text}' should not be visible, but was found at index ${index}.`);
        }
        process.stdout.write(`[AUT] Text '${text}' is not present as expected.\n`);
    }

    /** Verifies text IS present in column (exact match). */
    async verifyObjPresentInColumn(selector: Locator, text: string, timeout = 20000): Promise<void> {
        const index = await this.findCellIndexByText(selector, text, timeout);
        if (index === -1) {
            const count = await selector.count();
            throw new Error(`Text '${text}' should be visible, but was not found (searched ${count} cells).`);
        }
        process.stdout.write(`[AUT] Text '${text}' is present at index ${index}.\n`);
    }

    /** Clicks next page until target cell is found (exact match). Returns true if found. */
    async clickNextUntilFound(selector: Locator, nextButton: Locator, obj: string, maxPages = 50): Promise<boolean> {
        for (let pageNum = 0; pageNum < maxPages; pageNum++) {
            const index = await this.findCellIndexByText(selector, obj, 5000);
            if (index !== -1) {
                process.stdout.write(`[AUT] Found '${obj}' on page ${pageNum + 1} at index ${index}\n`);
                await selector.nth(index).click();
                return true;
            }
            if (!(await nextButton.isEnabled())) {
                process.stdout.write(`[AUT] Next button disabled after ${pageNum + 1} pages. '${obj}' not found.\n`);
                break;
            }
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
            throw new Error(`[AUT] Failed to switch: Tab index ${tabIndex} does not exist. Total tabs: ${count}`);
        }
        const targetPage = pages[tabIndex];
        await targetPage.bringToFront();
        const title = await targetPage.title();
        process.stdout.write(`[AUT] Switched to tab [${tabIndex}]: "${title}"\n`);
        return targetPage;
    }

    /** Closes tab by index. */
    async closeTabByIndex(tabIndex: number): Promise<void> {
        const pages = this.page.context().pages();
        if (!pages[tabIndex]) {
            process.stderr.write(`[AUT] No tab found at index ${tabIndex}. Skipping close.\n`);
            return;
        }
        if (pages.length > 1) {
            const title = await pages[tabIndex].title();
            process.stdout.write(`[AUT] Closing tab [${tabIndex}]: ${title}\n`);
            await pages[tabIndex].close();
        }
    }

    /** Closes all tabs except main (index 0). */
    async closeExtraTabs(): Promise<void> {
        const pages = this.page.context().pages();
        if (pages.length > 1) {
            process.stdout.write(`[AUT] Closing ${pages.length - 1} extra tabs.\n`);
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
        process.stdout.write(`[AUT] Downloaded file: ${filePath}\n`);
        return filePath;
    }

    /** Verifies file exists (accepts full path from downloadFile). */
    async verifyFileExists(filePath: string): Promise<void> {
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        process.stdout.write(`[AUT] File found: ${filePath}\n`);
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
            process.stdout.write(`[AUT] Successfully parsed PDF from ${apiEndpoint}. Characters: ${data.text.length}\n`);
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
            process.stdout.write(`[AUT] ${chalk.red(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
            throw new Error(`API returned ${status}, expected ${statusCode}. Response: ${body}`);
        }

        process.stdout.write(`[AUT] ${chalk.green(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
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
        process.stdout.write(`[AUT] ${chalk.green(`${method} ${endpoint} [${response.status()}]`)} - ${chalk.blue(`${duration} ms`)}\n`);
        return response.json();
    }

}