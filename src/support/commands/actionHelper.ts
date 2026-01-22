/**
 * ActionHelper - Playwright UI automation utility class
 * 
 * Provides helper methods for web page interactions including navigation, element actions,
 * waiting strategies, file handling, PDF validation, tab management, and API response tracking.
 * 
 * @example
 * const actionHelper = new ActionHelper(page);
 * await actionHelper.goto('/dashboard');
 * await actionHelper.click(element);
 */
import { expect, Page, FrameLocator, Locator } from "@playwright/test";
import { storeResponse } from "./JsonHelper";
import fs from "fs";
import pdfParse from 'pdf-parse';
import path from 'path';
import chalk from "chalk";
const { performance } = require('perf_hooks');


export default class ActionHelper {
    baseUrl: string;
    cellValue: string;
    start: any;
    context: any;

    constructor(private page: Page, private app?: FrameLocator) {
        this.baseUrl = process.env.BASEURL;
    }

    /** Navigates to relative URL by appending to base URL and waits for page load. */
    async goto(pageUrl: string, timeout = 30000) {
        const url = `${this.baseUrl}${pageUrl}`
        console.log('[AUT]', "Navigating to: " + url)
        await this.page.goto(url, { waitUntil: "domcontentloaded" });
        await this.page.waitForURL(url, { timeout, waitUntil: "domcontentloaded" });
        await this.waitforLoadPage();
    }

    /** Navigates to absolute URL with timeout and error handling. */
    async navigateTo(pageUrl: string, timeout = 60000) {
        try {
            await this.page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout });
            await this.page.waitForURL(pageUrl, { timeout });
            await this.waitforLoadPage()
        } catch (error) {
            console.error(chalk.red(`Error during navigation to ${pageUrl}: ${error.message}`));
            throw error;
        }
    }

    /** Clicks element by Locator after waiting for visibility. */
    async click(selector: Locator, index = 0, timeout = 20000) {
        const element = (selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.click({ timeout });
        //console.log('[AUT]', `Clicked ${element} successfully`);
    }

    /** Clicks table cell matching the specified value. */
    async clickAnyCellInTable(selector: Locator, obj: string, timeout = 20000) {
        const columnLocator = selector; // Locator for the column/cells
        const rowCount = await columnLocator.count(); // Get the number of rows/cells
        let isFound = false;
        for (let i = 0; i < rowCount; i++) {
            const cellValue = await columnLocator.nth(i).innerText({ timeout }); // Get the text of the cell
            if (cellValue === obj) {
                console.log('[AUT]', `Found matching CellValue at row ${i}: ${cellValue}`);
                await this.page.waitForTimeout(1500); // Buffer before clicking
                await columnLocator.nth(i).click({ timeout }); // Click on the matching cell
                await this.page.waitForTimeout(1000); // Buffer after clicking
                isFound = true;
                break; // Exit after clicking the first match
            }
        }
        if (!isFound) {
            throw new Error(`Object '${obj}' not found in the table.`);
        }
    }

    /** Verifies object is NOT present in column, throws if found. */
    async verifyObjNotPresentInColumn(selector: Locator, obj, timeout = 20000) {
        const columnLocator = selector;
        const rowCount = await columnLocator.count();
        let isFound = false;
        for (let i = 0; i < rowCount; i++) {
            const cellValue = await columnLocator.nth(i).innerText({ timeout });
            if (cellValue === obj) {
                isFound = true;
                break;
            }
        }
        if (isFound) {
            throw new Error(`Object '${obj}' should not be visible in the list, but was found.`);
        } else {
            console.log('[AUT]', `Object '${obj}' is not present in the list as expected.`);
        }
    }

    /** Verifies object IS present in column, throws if not found. */
    async verifyObjPresentInColumn(selector: Locator, obj, timeout = 20000) {
        const columnLocator = selector;
        const rowCount = await columnLocator.count();
        let isFound = false;
        for (let i = 0; i < rowCount; i++) {
            const cellValue = await columnLocator.nth(i).innerText({ timeout });
            if (cellValue === obj) {
                isFound = true;
                break;
            }
        }
        if (!isFound) {
            throw new Error(`Object '${obj}' should be visible in the list, but was not found.`);
        } else {
            console.log('[AUT]', `Object '${obj}' is present in the list as expected.`);
        }
    }

    /** Clicks a button that opens a new window/tab and verifies the new window's title. Closes the new window after validation. */
    async verifyNewWindowTitleAndCloseWindow(expectedTitle: string, selector: Locator) {
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            this.click(selector)
        ]);

        await newPage.waitForLoadState('load', { timeout: 30000 });
        const actualTitle = await newPage.title();

        try {
            if (actualTitle !== expectedTitle) {
                throw new Error(`Expected title "${expectedTitle}", but got "${actualTitle}"`);
            }
            console.log(chalk.green(`[AUT] New window title validated: "${actualTitle}"`));
        } finally {
            await newPage.close();
        }
    }

    /** Returns row index of cell matching the specified value. */
    async getRowIndexOfAnyObj(selector: Locator, obj: string, timeout = 30000) {
        const columnLocator = selector;
        const rowCount = await columnLocator.count();
        await this.page.waitForTimeout(500);
        for (let i = 0; i < rowCount; i++) {
            try {
                this.cellValue = await columnLocator.nth(i).innerText({ timeout });
                if (this.cellValue === obj) {
                    console.log('[AUT]', `Found matching CellValue at row ${i}: ${this.cellValue}`);
                    await this.page.waitForTimeout(1500);
                    return i;
                }
            } catch (error) {
                console.error(chalk.red(`Error while accessing cell at row ${i}: ${error.message}`));
            }
        }
        throw new Error(`Object '${obj}' not found in the table. Last checked cell value: ${this.cellValue}`);
    }

    /** Clicks next page button until target cell is found, returns true if found. */
    async clickNextUntilFound(selector: Locator, nextButton: Locator, obj: string, maxPages: number = 50): Promise<boolean> {
        for (let i = 0; i < maxPages; i++) {
            try {
                await this.clickAnyCellInTable(selector, obj);
                await this.customWait(4);//Extra Buffer
                return true;
            } catch (error) {
                // Not found on this page, try next page if available
                if (!(await nextButton.isEnabled())) {
                    break; // No more pages
                }
                await this.click(nextButton);
                await this.customWait(4);// Extra Buffer for page to load
            }
        }
        return false; // Not found after all pages
    }

    /** Checks checkbox by locator. */
    async check(locator: Locator, index: number = 0, timeout = 10000) {
        const element = locator.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        const isChecked = await element.isChecked();
        if (!isChecked) {
            await element.check({ force: true, timeout });
            await this.customWait(1);
            await expect(element).toBeChecked();
        }
    }

    /** Unchecks checkbox by locator. */
    async uncheck(locator: Locator, index: number = 0, timeout = 10000) {
        const element = locator.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        const isChecked = await element.isChecked();
        if (isChecked) {
            await element.setChecked(false, { force: true, timeout });
            await this.customWait(1);
            await expect(element).not.toBeChecked();
        }
    }

    /** Unchecks all visible checkboxes by getting count and iterating through each. */
    async uncheckAll(locator: Locator, timeout = 10000) {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await this.uncheck(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Deactivated checkbox at index ${i}`);
        }
    }

    /** Checks all visible checkboxes by getting count and iterating through each. */
    async checkAll(locator: Locator, timeout = 10000) {
        const count = await locator.count();
        for (let i = 0; i < count; i++) {
            await this.check(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Activated checkbox at index ${i}`);
        }
    }

    /** Checks the first N checkboxes from a locator. */
    async checkFirstN(locator: Locator, count: number, timeout = 10000) {
        for (let i = 0; i < count; i++) {
            await this.check(locator, i, timeout);
            await this.customWait(2);
            console.log(`[AUT] Activated checkbox at index ${i}`);
        }
    }

    /** Fills text into element by Locator. */
    async type(selector: Locator, text: string, index: number = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.clear();
        await element.fill(text);
    }

    /** Clears text from input field if it contains any text. */
    async clearTextIfPresent(selector: Locator, index: number = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        const currentValue = await element.inputValue({ timeout });
        if (currentValue.trim()) {
            await element.clear({ timeout });
        }
    }

    /** Gets input value from element by Locator. */
    async getInputValue(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return await element.inputValue({ timeout });
    }

    /** Gets inner text from element by Locator. */
    async getInnerText(selector: Locator, index = 0, timeout = 20000) {
        try {
            const element = selector.nth(index);
            await element.waitFor({ state: 'visible', timeout });
            return await element.innerText({ timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting inner text for selector: ${selector}`));
            throw new Error(`Failed to get inner text: ${error.message}`);
        }
    }

    /** Gets text content from element by Locator. */
    async getText(selector: Locator, index = 0, timeout = 20000) {
        const element = selector.nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return await element.textContent({ timeout });
    }

    /** Validates PDF file content contains expected text. */
    async validatePdfContentViaFilepath(pdfPath: string, expectedText: string): Promise<boolean> {
        const dataBuffer = fs.readFileSync(pdfPath);
        const data = await pdfParse(dataBuffer);
        return data.text.includes(expectedText);
    }

    /** Intercepts PDF API response and returns parsed PDF data. */
    async getPdfContentFromApi(apiEndpoint: string, method: string = 'GET', statusCode: number = 200) {
        const pdfBuffer = await this.waitForBffResponse(apiEndpoint, method, statusCode, 30000, true) as Buffer;
        const data = await pdfParse(pdfBuffer);
        return data
    }

    /** Switches to browser tab by index. */
    async switchTabByIndex(tabIndex: number) {
        // Get all pages (tabs)
        const pages = this.page.context().pages();
        pages.forEach((p, i) => console.log(`Tab ${i}: ${p.url()}`));
        if (tabIndex < 0 || tabIndex >= pages.length) {
            throw new Error(`Invalid tab index: ${tabIndex}. Available tabs: ${pages.length}`);
        }
        // Switch to the tab at the specified index
        const targetTab = pages[tabIndex];
        if (!targetTab) {
            throw new Error(`Tab not found at index: ${tabIndex}`);
        }
        // Bring the target tab to the front and perform actions
        await targetTab.bringToFront();
        console.log('[AUT]', `Switched to tab at index ${tabIndex}: ${await targetTab.title()}`);
        return targetTab;
    }

    /** Closes browser tab by index. */
    async closeTabByIndex(tabIndex: number) {
        const pages = this.page.context().pages();
        const targetTab = pages[tabIndex];
        if (pages.length > 1) {
            console.log('[AUT]', `Closing tab with title: ${await targetTab.title()}`);
            await targetTab.close();
        } else {
            console.log('[AUT]', 'Only one tab is open, no tabs to close.');
        }
    }

    /** Closes all extra browser tabs except main tab (index 0). */
    async closeExtraTabs() {
        const pages = this.page.context().pages();
        if (pages.length > 1) {
            console.log('[AUT]', `Closing ${pages.length - 1} extra tabs.`);
            await Promise.all(pages.slice(1).map(tab => tab.close()));
            await pages[0].bringToFront();
            console.log('[AUT]', 'Switched back to the main tab.');
        } else {
            console.log('[AUT]', 'No extra tabs to close.');
        }
    }

    /** Retrieves token from session storage and stores in file. */
    async getAndStoreTokenUI(key: string, fileName: string, property = 'token') {
        //const session = await this.page.context().storageState()
        const token = await this.page.evaluate((storageKey) => {
            return sessionStorage.getItem(storageKey);
        }, key);
        await storeResponse(property, fileName, token)
        //return sessionData;
    }

    /** Verifies file exists in downloads directory. */
    async verifyFileDownload(fileName: string) {
        const filePath = path.join('downloads', fileName);
        // Verify the file exists
        if (!fs.existsSync(filePath)) {
            throw (new Error(`File not found: ${filePath}`));
        }
        console.log('[AUT]', `File found successfully: ${filePath}`);
    }

    /** Downloads file using locator and returns file path. */
    async downloadFile(locator: any, timeout = 220000) {
        const [download] = await Promise.all([
            // Wait for the download event to be triggered.
            this.page.waitForEvent('download', { timeout }),
            // Click the element identified by the locator to start the download.
            this.page.click(`#${locator}`, { timeout }),
            // Add a buffer time to ensure the download process completes.
            this.page.waitForTimeout(6000)
        ]);

        // Define the directory where the file will be saved.
        const downloadPath = 'downloads';
        // Get the suggested file name from the download event.
        const downloadedFileName = download.suggestedFilename();
        // Construct the full path for the downloaded file.
        const downloadedFilePath = path.join(downloadPath, downloadedFileName);

        // Save the file to the specified path.
        await download.saveAs(downloadedFilePath);
        console.log(`Download completed: ${downloadedFilePath}`);

        return downloadedFilePath;
    }

    /** Captures and logs current page URL. */
    async captureURL() {
        const current_url = this.page.url();
        console.log('[AUT]', current_url);
    }

    /** Reloads current page and waits for page load. */
    async reloadPage() {
        await this.page.reload({ timeout: 30000 });
        await this.waitforLoadPage()
    }

    /** Uploads file and verifies filename appears in UI. */
    async uploadFile(filePath: string) {
        // Set the file for the input[type="file"] element
        await this.page.setInputFiles('input[type="file"]', filePath);
        // Extract the file name from the file path
        const fileName = path.basename(filePath);
        // Verify the file name appears in the UI (adjust selector as needed)
        expect(await this.getText(this.page.locator('[class="file-name"]'))).toContain(fileName);
    }

    /** Presses specified keyboard key. */
    async pressKeyboard(press: string) {
        await this.page.keyboard.press(press);
    }

    /** Custom wait in seconds. */
    async customWait(seconds: number) {
        const duration = seconds * 1000; // Convert seconds to milliseconds
        await this.page.waitForTimeout(duration);
    }

    /** Waits for page URL to match endpoint. */
    async waitForUrl(endpoint: string, timeout?: 30000) {
        await this.page.waitForURL(`**/${endpoint}`, { timeout, waitUntil: 'domcontentloaded' });
    }

    /** Waits for page to be fully loaded (DOM, resources, body attached). */
    async waitforLoadPage(timeout = 60000) {
        try {
            // Wait for basic DOM content to be loaded
            await this.page.waitForLoadState('domcontentloaded', { timeout });

            // Wait for all resources to be loaded (stylesheets, images, etc.)
            await this.page.waitForLoadState('load', { timeout });

            // Ensure document is completely ready
            await this.page.waitForFunction(() => document.readyState === 'complete', null, { timeout });

            // Ensure body is attached
            await this.page.waitForSelector('body', { state: 'attached', timeout });

        } catch (error) {
            console.error(chalk.red(`[waitforLoadPage] ${error.message}`));
            throw error;
        }
    }

    /** Waits for BFF API call to complete and returns response data. */
    async waitForBffResponse(endpoint: string, method: string = 'POST', statusCode: number = 200, timeout: number = 60000, asBuffer: boolean = false) {
        const startTime = performance.now();

        try {
            const response = await this.page.waitForResponse(
                (res) => res.url().includes(`api/${endpoint}`) && res.request().method() === method,
                { timeout }
            );

            const duration = (performance.now() - startTime).toFixed(2);
            const actualStatus = response.status();

            if (actualStatus === statusCode) {
                console.log(`[AUT] ${chalk.green(`${method} ${endpoint} [${actualStatus}]`)} - ${chalk.blue(`${duration} ms`)}`);
                return await this.handleResponseData(response, asBuffer);
            } else {
                console.log(`[AUT] ${chalk.red(`${method} ${endpoint} [${actualStatus}]`)} - ${chalk.blue(`${duration} ms`)}`);
                const body = await response.text().catch(() => '');
                if (body) console.log(`[AUT] ${chalk.red(`Error: ${body}`)}`);
                throw new Error(`API returned ${actualStatus}, expected ${statusCode}. Response: ${body}`);
            }
        } catch (error) {
            if (error.message.includes('Timeout')) {
                throw new Error(`Timeout: No response for ${method} ${endpoint} after ${timeout}ms`);
            }
            throw error;
        }
    }

    /** Waits for BFF response before navigating to URL. */
    async waitForBffAndNavigate(endpoint: string, url: string, method: string = 'POST', statusCode: number = 200, timeout: number = 30000) {
        const startTime = performance.now();

        try {
            const responsePromise = this.page.waitForResponse(
                (res) => res.url().includes(`api/${endpoint}`) && res.request().method() === method && res.status() === statusCode,
                { timeout }
            );

            await this.page.goto(url, { timeout: 60000, waitUntil: 'domcontentloaded' });
            await this.page.waitForURL(url, { timeout: 60000, waitUntil: 'domcontentloaded' });

            const response = await responsePromise;
            const duration = (performance.now() - startTime).toFixed(2);

            console.log(`[AUT] ${chalk.green(`${method} ${endpoint} [${response.status()}]`)} - ${chalk.blue(`${duration} ms`)}`);
            return response;

        } catch (error) {
            console.log(chalk.red(`[AUT] Timeout waiting for ${method} ${endpoint} after ${timeout}ms`));
            console.log(chalk.red(`[AUT] Current URL: ${this.page.url()}`));
            throw new Error(`No response received for ${method} ${endpoint} within ${timeout}ms`);
        }
    }

    /** Handles response data, returns parsed JSON or Buffer. */
    async handleResponseData(response: any, asBuffer: boolean) {
        if (asBuffer) {
            return await response.body();
        }

        const text = await response.text();
        if (!text) return null;

        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    }

    /** Starts performance timer. */
    async startTime() {
        this.start = performance.now();
        //console.log('[AUT]', `BFF Call Started: ${this.start.toFixed(2)} ms`);
    }

    /** Ends performance timer and logs duration. */
    async endTime() {
        await this.page.waitForLoadState()
        const end = performance.now();
        console.log('[AUT]', `Time taken: ${chalk.blue((end - this.start).toFixed(2))} ms`)
    }

    /** Waits for element to become visible. */
    async waitForSelector(selector: Locator, timeout: number = 30000, index: number = 0) {
        await selector.nth(index).waitFor({ state: 'visible', timeout });
    }

    /** Selects dropdown option by pressing ArrowDown N times, then Enter. */
    async selectDropdownOption(presses: number = 1, direction: 'ArrowDown' | 'ArrowUp' = 'ArrowDown') {
        for (let i = 0; i < presses; i++) {
            await this.page.keyboard.press(direction);
            await this.page.waitForTimeout(100);
        }
        await this.page.keyboard.press('Enter');
        await this.customWait(1);
    }

}