/**
 * ActionHelper - Playwright UI automation utility class
 * 
 * Provides helper methods for web page interactions including navigation, element actions,
 * waiting strategies, file handling, PDF validation, tab management, and API response tracking.
 * 
 * @example
 * const actionHelper = new ActionHelper(page);
 * await actionHelper.goto('dashboard');
 * await actionHelper.click(element);
 */
import { expect, Page, FrameLocator, Locator } from "@playwright/test";
import { storeResponse } from "./JsonHelper";
import { performance } from "perf_hooks";
import fs from "fs";
import pdfParse from 'pdf-parse';
import path from 'path';
import chalk from "chalk";

export default class ActionHelper {
    baseUrl: string;
    private perfStart: number;

    constructor(private page: Page, private app?: FrameLocator) {
        this.baseUrl = process.env.BASEURL;
    }

    // ==================== NAVIGATION ====================

    /** Navigates to relative URL by appending to base URL. */
    async goto(pageUrl: string, timeout = 30000) {
        const url = `${this.baseUrl}${pageUrl}`;
        console.log('[AUT]', "Navigating to: " + url);
        await this.page.goto(url, { waitUntil: "domcontentloaded" });
        await this.page.waitForURL(url, { timeout, waitUntil: "domcontentloaded" });
        await this.waitforLoadPage();
    }

    /** Navigates to absolute URL. */
    async navigateTo(pageUrl: string, timeout = 60000) {
        await this.page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout });
        await this.page.waitForURL(pageUrl, { timeout });
        await this.waitforLoadPage();
    }

    /** Reloads current page. */
    async reloadPage() {
        await this.page.reload({ timeout: 30000 });
        await this.waitforLoadPage();
    }

    /** Logs current page URL. */
    async captureURL() {
        console.log('[AUT]', this.page.url());
    }

    // ==================== ELEMENT ACTIONS ====================

    /** Clicks element after waiting for visibility. */
    async click(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.click({ timeout });
    }

    /** Fills text into input element. */
    async type(selector: Locator, text: string, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.clear();
        await element.fill(text);
    }

    /** Clears text from input if present. */
    async clearTextIfPresent(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        if ((await element.inputValue({ timeout })).trim()) {
            await element.clear({ timeout });
        }
    }

    /** Presses keyboard key. */
    async pressKeyboard(key: string) {
        await this.page.keyboard.press(key);
    }

    /** Selects dropdown option by pressing ArrowDown/Up N times, then Enter. */
    async selectDropdownOption(presses = 1, direction: 'ArrowDown' | 'ArrowUp' = 'ArrowDown') {
        for (let i = 0; i < presses; i++) {
            await this.page.keyboard.press(direction);
            await this.page.waitForTimeout(100);
        }
        await this.page.keyboard.press('Enter');
        await this.customWait(1);
    }

    // ==================== CHECKBOX ACTIONS ====================

    /** Checks checkbox if not already checked. */
    async check(locator: Locator, index = 0, timeout = 15000) {
        const element = locator.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        if (!(await element.isChecked())) {
            await element.check({ force: true, timeout });
            await this.customWait(1);
            await expect(element).toBeChecked({ timeout });
        }
    }

    /** Unchecks checkbox if checked. */
    async uncheck(locator: Locator, index = 0, timeout = 15000) {
        const element = locator.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        if (await element.isChecked()) {
            await element.setChecked(false, { force: true, timeout });
            await this.customWait(1);
            await expect(element).not.toBeChecked({ timeout });
        }
    }

    /** Checks all matching checkboxes. */
    async checkAll(locator: Locator, timeout = 15000) {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await this.check(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Activated checkbox at index ${i}`);
        }
    }

    /** Unchecks all matching checkboxes. */
    async uncheckAll(locator: Locator, timeout = 15000) {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await this.uncheck(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Deactivated checkbox at index ${i}`);
        }
    }

    /** Checks the first N checkboxes. */
    async checkFirstN(locator: Locator, count: number, timeout = 15000) {
        for (let i = 0; i < count; i++) {
            await this.check(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Activated checkbox at index ${i}`);
        }
    }

    // ==================== GET VALUES ====================

    /** Gets input value from element. */
    async getInputValue(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return element.inputValue({ timeout });
    }

    /** Gets inner text from element. */
    async getInnerText(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return element.innerText({ timeout });
    }

    /** Gets text content from element. */
    async getText(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return element.textContent({ timeout });
    }

    // ==================== TABLE OPERATIONS ====================

    /** Clicks table cell matching the specified value. */
    async clickAnyCellInTable(selector: Locator, obj: string, timeout = 20000) {
        const count = await selector.count();
        for (let i = 0; i < count; i++) {
            const cell = selector.nth(i);
            const cellText = await cell.innerText({ timeout });
            if (cellText === obj) {
                console.log('[AUT]', `Found matching cell at row ${i}: ${obj}`);
                await this.waitforLoadPage();
                await cell.click({ timeout });
                await this.waitforLoadPage();
                return;
            }
        }
        throw new Error(`Object '${obj}' not found in the table.`);
    }

    /** Returns row index of cell matching value. */
    async getRowIndexOfAnyObj(selector: Locator, obj: string, timeout = 20000): Promise<number> {
        const count = await selector.count();
        for (let i = 0; i < count; i++) {
            const cellText = await selector.nth(i).innerText({ timeout });
            if (cellText === obj) {
                console.log('[AUT]', `Found matching cell at row ${i}: ${obj}`);
                return i;
            }
        }
        throw new Error(`Object '${obj}' not found in the table.`);
    }

    /** Verifies object is NOT present in column. */
    async verifyObjNotPresentInColumn(selector: Locator, obj: string, timeout = 20000) {
        const count = await selector.count();
        for (let i = 0; i < count; i++) {
            const cellText = await selector.nth(i).innerText({ timeout });
            if (cellText === obj) {
                throw new Error(`Object '${obj}' should not be visible, but was found.`);
            }
        }
        console.log('[AUT]', `Object '${obj}' is not present as expected.`);
    }

    /** Verifies object IS present in column. */
    async verifyObjPresentInColumn(selector: Locator, obj: string, timeout = 20000) {
        const count = await selector.count();
        for (let i = 0; i < count; i++) {
            const cellText = await selector.nth(i).innerText({ timeout });
            if (cellText === obj) {
                console.log('[AUT]', `Object '${obj}' is present as expected.`);
                return;
            }
        }
        throw new Error(`Object '${obj}' should be visible, but was not found.`);
    }

    /** Clicks next page until target cell is found. Returns true if found. */
    async clickNextUntilFound(selector: Locator, nextButton: Locator, obj: string, maxPages = 50): Promise<boolean> {
        for (let i = 0; i < maxPages; i++) {
            try {
                await this.clickAnyCellInTable(selector, obj);
                await this.customWait(4);
                return true;
            } catch {
                if (!(await nextButton.isEnabled())) break;
                await this.click(nextButton);
                await this.customWait(4);
            }
        }
        return false;
    }

    // ==================== TAB MANAGEMENT ====================

    /** Switches to tab by index. */
    async switchTabByIndex(tabIndex: number) {
        const pages = this.page.context().pages();
        if (tabIndex < 0 || tabIndex >= pages.length) {
            throw new Error(`Invalid tab index: ${tabIndex}. Available: ${pages.length}`);
        }
        await pages[tabIndex].bringToFront();
        console.log('[AUT]', `Switched to tab ${tabIndex}: ${await pages[tabIndex].title()}`);
        return pages[tabIndex];
    }

    /** Closes tab by index. */
    async closeTabByIndex(tabIndex: number) {
        const pages = this.page.context().pages();
        if (pages.length > 1) {
            console.log('[AUT]', `Closing tab: ${await pages[tabIndex].title()}`);
            await pages[tabIndex].close();
        }
    }

    /** Closes all tabs except main (index 0). */
    async closeExtraTabs() {
        const pages = this.page.context().pages();
        if (pages.length > 1) {
            console.log('[AUT]', `Closing ${pages.length - 1} extra tabs.`);
            await Promise.all(pages.slice(1).map(tab => tab.close()));
            await pages[0].bringToFront();
        }
    }

    /** Clicks element that opens new window, verifies title, then closes it. */
    async verifyNewWindowTitleAndCloseWindow(expectedTitle: string, selector: Locator) {
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            this.click(selector)
        ]);
        await newPage.waitForLoadState('load', { timeout: 20000 });
        const actualTitle = await newPage.title();
        if (actualTitle !== expectedTitle) {
            await newPage.close();
            throw new Error(`Expected title "${expectedTitle}", got "${actualTitle}"`);
        }
        console.log(chalk.green(`[AUT] New window title validated: "${actualTitle}"`));
        await newPage.close();
    }

    // ==================== FILE OPERATIONS ====================

    /** Downloads file and returns file path. */
    async downloadFile(locator: string, timeout = 220000) {
        const [download] = await Promise.all([
            this.page.waitForEvent('download', { timeout }),
            this.page.click(`#${locator}`, { timeout }),
        ]);
        const filePath = path.join('downloads', download.suggestedFilename());
        await download.saveAs(filePath);
        console.log(`[AUT] Download completed: ${filePath}`);
        return filePath;
    }

    /** Verifies file exists in downloads directory. */
    async verifyFileDownload(fileName: string) {
        const filePath = path.join('downloads', fileName);
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        console.log('[AUT]', `File found: ${filePath}`);
    }

    /** Uploads file and verifies filename in UI. */
    async uploadFile(filePath: string) {
        await this.page.setInputFiles('input[type="file"]', filePath);
        const fileName = path.basename(filePath);
        expect(await this.getText(this.page.locator('[class="file-name"]'))).toContain(fileName);
    }

    /** Validates PDF content contains expected text. */
    async validatePdfContentViaFilepath(pdfPath: string, expectedText: string): Promise<boolean> {
        const data = await pdfParse(fs.readFileSync(pdfPath));
        return data.text.includes(expectedText);
    }

    /** Gets PDF content from API response. */
    async getPdfContentFromApi(apiEndpoint: string, method = 'GET', statusCode = 200) {
        const pdfBuffer = await this.waitForBffResponse(apiEndpoint, method, statusCode, 20000, true) as Buffer;
        return pdfParse(pdfBuffer);
    }

    // ==================== STORAGE ====================

    /** Gets token from session storage and stores in file. */
    async getAndStoreTokenUI(key: string, fileName: string, property = 'token') {
        const token = await this.page.evaluate((k) => sessionStorage.getItem(k), key);
        await storeResponse(property, fileName, token);
    }

    // ==================== WAITING ====================

    /** Custom wait in seconds. */
    async customWait(seconds: number) {
        await this.page.waitForTimeout(seconds * 1000);
    }

    /** Waits for URL to match endpoint pattern. */
    async waitForUrl(endpoint: string, timeout = 20000) {
        await this.page.waitForURL(`**/${endpoint}`, { timeout, waitUntil: 'domcontentloaded' });
    }

    /** Waits for element to become visible. */
    async waitForSelector(selector: Locator, timeout = 20000, index = 0) {
        await selector.nth(index).waitFor({ state: 'visible', timeout });
    }

    /** Waits for page to be fully loaded. */
    async waitforLoadPage(timeout = 60000) {
        await this.page.waitForLoadState('domcontentloaded', { timeout });
        await this.page.waitForLoadState('load', { timeout });
        await this.page.waitForFunction(() => document.readyState === 'complete', null, { timeout });
        await this.page.waitForSelector('body', { state: 'attached', timeout });
    }

    // ==================== BFF/API RESPONSE TRACKING ====================

    /** Waits for BFF API response and returns data. */
    async waitForBffResponse(endpoint: string, method = 'POST', statusCode = 200, timeout = 60000, asBuffer = false) {
        const start = performance.now();
        const response = await this.page.waitForResponse(
            (res) => res.url().includes(`api/${endpoint}`) && res.request().method() === method,
            { timeout }
        );
        const duration = (performance.now() - start).toFixed(2);
        const status = response.status();

        if (status !== statusCode) {
            const body = await response.text().catch(() => '');
            console.log(`[AUT] ${chalk.red(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}`);
            throw new Error(`API returned ${status}, expected ${statusCode}. Response: ${body}`);
        }

        console.log(`[AUT] ${chalk.green(`${method} ${endpoint} [${status}]`)} - ${chalk.blue(`${duration} ms`)}`);
        return asBuffer ? response.body() : this.parseResponse(response);
    }

    /** Waits for BFF response while navigating. */
    async waitForBffAndNavigate(endpoint: string, url: string, method = 'POST', statusCode = 200, timeout = 20000) {
        const start = performance.now();
        const responsePromise = this.page.waitForResponse(
            (res) => res.url().includes(`api/${endpoint}`) && res.request().method() === method && res.status() === statusCode,
            { timeout }
        );
        await this.page.goto(url, { timeout: 60000, waitUntil: 'domcontentloaded' });
        await this.page.waitForURL(url, { timeout: 60000, waitUntil: 'domcontentloaded' });
        const response = await responsePromise;
        console.log(`[AUT] ${chalk.green(`${method} ${endpoint} [${response.status()}]`)} - ${chalk.blue(`${(performance.now() - start).toFixed(2)} ms`)}`);
        return response;
    }

    /** Parses response as JSON or returns text. */
    private async parseResponse(response: any) {
        const text = await response.text();
        if (!text) return null;
        try { return JSON.parse(text); } catch { return text; }
    }

    // ==================== PERFORMANCE TIMING ====================

    /** Starts performance timer. */
    async startTimer() {
        this.perfStart = performance.now();
    }

    /** Ends timer and logs duration. */
    async endTimer() {
        await this.page.waitForLoadState();
        console.log('[AUT]', `Time taken: ${chalk.blue((performance.now() - this.perfStart).toFixed(2))} ms`);
    }
}