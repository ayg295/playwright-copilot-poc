/**
 * ActionHelper is a utility class for Playwright-based UI automation.
 * 
 * This class provides a comprehensive set of helper methods to interact with web pages,
 * including navigation, element interaction, waiting for page states, file upload/download,
 * PDF validation, pagination handling, and more. It is designed to streamline the process
 * of writing robust and maintainable end-to-end tests.
 * 
 * ## Features
 * - Navigation: Methods to navigate to URLs, reload pages, and capture the current URL.
 * - Waiting: Custom waits, waiting for page load states, and dynamic waits for API responses.
 * - Element Interaction: Click, type, check/uncheck, select, and retrieve text/value from elements using various selectors (CSS, role, testId, text, RegExp).
 * - Table Utilities: Find, click, and verify table cells; handle pagination and row counting.
 * - File Handling: Upload and download files, verify downloads, and validate PDF content (via API or blob URL).
 * - Tab Management: Switch, close, and manage browser tabs.
 * - Token Management: Retrieve and store tokens from session storage.
 * - Screenshot: Capture screenshots for test scenarios.
 * - DataTable Utilities: Convert Cucumber DataTables to arrays.
 * - Performance: Record and log timing for BFF (Backend For Frontend) API calls.
 * 
 * ## Usage
 * Instantiate ActionHelper with a Playwright Page object:
 * 
 * ```typescript
 * const actionHelper = new ActionHelper(page);
 * await actionHelper.goto('/dashboard');
 * await actionHelper.clickByRole('button', 'Submit');
 * ```
 * 
 * ## Dependencies
 * - Playwright Page object
 * - Node.js modules: fs, path
 * - pdf-parse for PDF validation
 * - chalk for colored console output
 * - Custom helpers: assertHelper, storeResponse
 * 
 * ## Notes
 * - Many methods throw errors with descriptive messages if actions fail.
 * - Designed for extensibility and integration with Cucumber.js and Playwright test suites.
 * - Some methods assume specific selectors or UI conventions; adjust as needed for your application.
 * 
 * @class ActionHelper
 * @export
 */
import { expect, Page } from "@playwright/test";
import { assertHelper, createPageObject } from "./getPages";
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

    constructor(private page: Page) {
        this.baseUrl = process.env.BASEURL;
    }

    // Custom wait
    async customWait(seconds: number) {
        const duration = seconds * 1000; // Convert seconds to milliseconds
        await this.page.waitForTimeout(duration);
    }

    // Generates a random number between 10000 and 99999
    async generateNumber() {
        const generatedNumber = Math.floor(10000 + Math.random() * 90000).toString();
        return generatedNumber;
    }

    /**
     * Waits for the page to be fully loaded and ready for interaction.
     * - Waits for DOMContentLoaded.
     * - Waits for document.readyState === 'complete'.
     * - Waits for <body> to be attached.
     * - Adds a short buffer timeout.
     * @param timeout - Maximum time to wait for each step (default: 60000ms).
     */
    async waitforLoadPage(timeout = 60000) {
        try {
            await this.page.waitForLoadState('domcontentloaded', { timeout });
            await this.page.waitForFunction(() => document.readyState === 'complete', null, { timeout });
            await this.page.waitForSelector('body', { state: 'attached', timeout });
            await this.page.waitForTimeout(3000); // Extra buffer
        } catch (error) {
            console.error(chalk.red(`[waitforLoadPage] ${error.message}`));
            throw error;
        }
    }

    /**
     * Waits dynamically for a BFF (Backend For Frontend) API call to complete.
     * @param endpoint - The API endpoint substring to match in the request URL (e.g., '/api/CreateFavoriteForFormula').
     * @param method - The HTTP method to match (default: 'POST').
     * @param statusCode - The expected response status code (default: 200).
     * @param timeout - Maximum wait time in milliseconds (default: 60000).
     * @param asBuffer - If true, returns the response body as a Buffer (for binary files like PDF).
     */
    async waitForBffResponse(endpoint: string, method: string = 'POST', status_code: number = 200, timeout: number = 60000, as_buffer: boolean = false) {
        const res = await this.page.waitForResponse(response =>
            response.url().includes(`/api/${endpoint}`) &&
            response.request().method() === method &&
            response.status() === status_code,
            { timeout }
        );
        if (as_buffer) {
            return await res.body(); // returns Buffer
        }
        const text = await res.text();
        if (!text) {
            return null; // No content in response
        }
        try {
            return JSON.parse(text);
        } catch (e) {
            // Not valid JSON, return as text or handle as needed
            return text;
        }
    }

    //Capture Time started 
    async startTime() {
        this.start = performance.now();
    }

    // This method captures the end time and calculates the duration for performance measurement.
    async endTime() {
        await this.page.waitForLoadState()
        const end = performance.now();
        console.log('[AUT]', `Time taken: ${chalk.blue((end - this.start).toFixed(2))} ms`)
    }

    /**
     * Waits for a selector to appear on the page within a specified timeout.
     *
     * @param selector - The CSS selector to wait for.
     * @param timeout - Maximum time to wait for the selector in milliseconds (default: 15000).
     * @returns A promise that resolves when the selector appears.
     * @throws An error if the selector does not appear within the timeout.
     */
    async waitForSelector(selector, timeout: number = 15000) {
        await this.page.waitForSelector(selector, { timeout });
    }


    /**
     * Navigates the browser to the specified page URL by appending it to the base URL.
     * Waits for the DOM content to be fully loaded before proceeding.
     * 
     * @param page_url - The relative URL of the page to navigate to.
     * @returns A promise that resolves once the navigation and page load are complete.
     * Ex:formulasearch will be www.paintmixerpro.com/formulasearch
     */
    async goto(page_url: string) {
        const url = `${this.baseUrl}${page_url}`
        console.log('[AUT]', "Navigating to: " + url)
        await this.page.goto(url, { waitUntil: "domcontentloaded" });
        await this.waitforLoadPage();
    }

    /**
     * Navigates to a specific URL with a timeout and handles errors during navigation.
     * 
     * @param page_url - The URL to navigate to.
     * @param timeout - The maximum time to wait for the navigation to complete, in milliseconds. Defaults to 60000.
     * @throws An error if the navigation or page load process fails.
     */
    async navigateTo(page_url: string, timeout = 60000) {
        try {
            await this.page.goto(page_url, { timeout, waitUntil: 'load' });
            await this.waitforLoadPage();
        } catch (error) {
            console.error(chalk.red(`Error during navigation to ${page_url}: ${error.message}`));
            throw error;
        }
    }

    /**
     * Clicks an element using its ARIA role and accessible name.
     *
     * @param role - The ARIA role of the element (e.g., 'button', 'menuitem').
     * @param selector - The accessible name or RegExp to match the element.
     * @param option - (Optional) If true, matches the name exactly.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @throws Will throw an error if the element is not found or not visible.
     * menuitem, button, cell, option, heading, link, listbox, combobox, textbox
     * @example
     * await actionHelper.clickByRole('button', 'Submit');
     */
    async clickByRole(role, selector: string | RegExp, option?: boolean, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector, exact: option }).nth(index);
        await elements.waitFor({
            state: "visible", timeout
        });
        await elements.click({ timeout });
    }

    /**
     * Presses a keyboard arrow key (default: 'ArrowDown') followed by 'Enter'.
     *
     * This method simulates keyboard navigation, typically used for selecting items
     * in dropdowns or autocomplete fields. It presses the specified arrow key,
     * waits briefly, then presses the Enter key.
     *
     * @param key - The arrow key to press first (default: 'ArrowDown').
     * @param key2 - The key to press after the arrow (default: 'Enter').
     * @returns {Promise<void>} A promise that resolves after the keys are pressed.
     *
     * @example
     * await actionHelper.pressArrowWithEnter(); // ArrowDown + Enter
     * await actionHelper.pressArrowWithEnter('ArrowUp', 'Enter');
     */
    async pressArrowWithEnter(key = 'ArrowDown', key2 = 'Enter') {
        await this.page.keyboard.press(key);
        await this.page.waitForTimeout(100);
        await this.page.keyboard.press(key2);
        await this.customWait(1);
    }

    /**
     * Clicks on a specified element after waiting for the page to load.
     *
     * @param selector - The selector or regular expression used to locate the element.
     * @param index - The index of the element to click if multiple elements match the selector. Defaults to 0.
     * @param timeout - The maximum time to wait for the element to be clickable, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves when the click action is completed.
     */
    async click(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        await element.click({ timeout });
    }

    /**
     * Clicks on an element located by the given selector and index after waiting for it to become visible.
     *
     * @param selector - The selector string used to locate the element.
     * @param index - The index of the element to click if multiple elements match the selector. Defaults to 0.
     * @param timeout - The maximum time to wait for the element to become visible and clickable, in milliseconds. Defaults to 5000ms.
     * @throws Will throw an error if the element does not become visible or clickable within the specified timeout.
     */
    async clickByLocator(selector: string, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.click({ timeout });
    }

    /**
     * Clicks on an element containing the specified text.
     *
     * This method searches for an element on the page that matches the provided text or regular expression,
     * waits for it to become visible, and then performs a click action on it.
     *
     * @param name - The text or regular expression to match the element by.
     * @param index - (Optional) The index of the matching element to click if multiple are found. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible and clickable, in milliseconds. Defaults to 5000 ms.
     *
     * @throws Will throw an error if the element does not become visible within the specified timeout.
     */
    async clickByText(name: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByText(name).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.click({ timeout });
    }

    /**
     * Clicks a specific cell in a table based on its value.
     *
     * This method iterates through all cells matched by the selector, compares their text content
     * to the provided value (`obj`), and clicks the first cell that matches.
     * Throws an error if no matching cell is found.
     *
     * @param selector - The locator for the table cells (e.g., a column selector).
     * @param obj - The value to match in the cell.
     * @param timeout - The maximum time to wait for each cell's text, in milliseconds. Defaults to 5000.
     * @throws Error if the value is not found in any cell.
     */
    async clickAnyCellInTable(selector: string, obj: string, timeout = 5000) {
        const columnLocator = this.page.locator(selector); // Locator for the column/cells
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

    /**
     * Checks that a specific formula ID is NOT present in a column.
     * Throws an error if the formula is found.
     * 
     * @param selector - The column selector.
     * @param obj - The formula ID to check for.
     * @param timeout - Timeout for each cell lookup (default: 5000).
     */
    async verifyObjNotPresentInColumn(selector, obj, timeout = 5000) {
        const columnLocator = this.page.locator(selector);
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

    // This method retrieves the row index of a cell in a table based on its value.
    async getRowIndexByLocatorAndObj(selector: string, obj: string, timeout = 30000) {
        const columnLocator = this.page.locator(selector);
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

    /**
     * Clicks the next page button until the target formula cell is found and clicked, or no more pages.
     * @param Obj - The formula UFN to search for.
     * @param selector - Selector for the "next page" button.
     * @param max_pages - Optional: maximum number of pages to search (default: 50).
     * @returns true if found and clicked, false if not found after all pages.
     */
    async clickNextUntilFound(selector, next_button, obj: string, max_pages: number = 50): Promise<boolean> {
        for (let i = 0; i < max_pages; i++) {
            try {
                await this.clickAnyCellInTable(selector, obj);
                await this.customWait(2);//Extra Buffer
                return true;
            } catch (error) {
                // Not found on this page, try next page if available
                const nextBtn = next_button;
                if (!nextBtn || !(await assertHelper.isEnabledByRole('button', nextBtn))) {
                    break; // No more pages
                }
                await this.clickByRole('button', nextBtn);
                await this.customWait(4);// Extra Buffer for page to load
            }
        }
        return false; // Not found after all pages
    }

    /**
     * Retrieves a specific element on the page based on the provided selector and index.
     * Waits for the page to load and ensures the element is visible before returning it.
     * 
     * @param selector - The CSS selector used to locate the element.
     * @param index - The index of the element in case multiple elements match the selector. Defaults to 0.
     * @param timeout - The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A Playwright Locator object representing the found element.
     * @throws An error if the element is not found or does not become visible within the specified timeout.
     */
    async getByLocator(selector: string, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return element;
    }

    /**
     * Checks a checkbox using a selector and index.
     *
     * @param selector - The CSS selector (string) or RegExp to match the checkbox.
     * @param index - (Optional) The zero-based index of the matching checkbox. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.check('.my-checkbox');
     */
    async check(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        const isChecked = await element.isChecked({ timeout });
        if (!isChecked) {
            await element.check({ timeout });
            console.log('[AUT]', `Checked ${await element.innerText()}`);
        }
    }

    /**
     * Unchecks a checkbox using a selector and index.
     *
     * @param selector - The CSS selector (string) or RegExp to match the checkbox.
     * @param index - (Optional) The zero-based index of the matching checkbox. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.uncheck('.my-checkbox');
     */
    async uncheck(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        const isChecked = await element.isChecked({ timeout });
        if (isChecked) {
            await element.uncheck({ timeout: 5000 });
            console.log('[AUT]', `UnChecked ${await element.textContent()}`);
        }
    }

    /**
        * Checks a checkbox using its ARIA role and accessible name.
        *
        * @param selector - The accessible name or RegExp to match the checkbox.
        * @param index - (Optional) The zero-based index of the matching checkbox. Defaults to 0.
        * @param option - (Optional) If true, matches the name exactly.
        * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
        * @example
        * await actionHelper.checkByRole('My Checkbox');
        */
    async checkByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        // Only set checked if not already checked to avoid unnecessary state changes
        if (!await element.isChecked()) {
            await element.setChecked(true, { timeout });
        }
        await expect(element).toBeChecked();
        console.log('[AUT]', `Checked ${await element.textContent()}`);
    }

    /**
     * Unchecks a checkbox using its ARIA role and accessible name.
     *
     * @param selector - The accessible name or RegExp to match the checkbox.
     * @param index - (Optional) The zero-based index of the matching checkbox. Defaults to 0.
     * @param option - (Optional) If true, matches the name exactly.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.uncheckByRole('My Checkbox');
     */
    async uncheckByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.setChecked(false, { timeout });
        await expect(element).not.toBeChecked();
        console.log('[AUT]', `UnChecked ${await element.textContent()}`);
    }

    /**
     * Unchecks a checkbox using its TestId.
     *
     * @param selector - The TestId or regular expression to match the element.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.uncheckByTestId('my-checkbox');
     */
    async uncheckByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.setChecked(false, { timeout });
        await expect(element).not.toBeChecked();
        console.log('[AUT]', `UnChecked ${await element.textContent()}`);
    }

    /**
     * Checks a checkbox using its TestId.
     *
     * @param selector - The TestId or regular expression to match the element.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.checkByTestId('my-checkbox');
     */
    async checkByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        // Only set checked if not already checked to avoid unnecessary state changes
        if (!await element.isChecked()) {
            await element.setChecked(true, { timeout });
        }
        await expect(element).toBeChecked();
        console.log('[AUT]', `Checked ${await element.textContent()}`);
    }

    /**
     * Checks a checkbox using its locator.
     *
     * @param selector - The CSS selector for the checkbox.
     * @param index - (Optional) The zero-based index of the checkbox if multiple match. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.checkByLocator('.my-checkbox');
     */
    async checkByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        // Only set checked if not already checked to avoid unnecessary state changes
        if (!await element.isChecked()) {
            await element.setChecked(true, { timeout });
        }
        await expect(element).toBeChecked();
        console.log('[AUT]', `Checked element with text: ${await element.textContent()}`);
    }

    /**
     * Unchecks a checkbox using its locator.
     *
     * @param selector - The CSS selector for the checkbox.
     * @param index - (Optional) The zero-based index of the checkbox if multiple match. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @example
     * await actionHelper.uncheckByLocator('.my-checkbox');
     */
    async uncheckByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.setChecked(false, { timeout });
        await expect(element).not.toBeChecked();
        console.log('[AUT]', `Unchecked element with text: ${await element.textContent()}`);
    }

    /**
     * Types text into a textbox or input element using a selector (string or RegExp).
     * This method uses the getElement utility to locate the element and then fills it with the provided text.
     * Useful when Playwright's built-in locator methods have trouble finding the element.
     *
     * @param selector - The CSS selector (string) or RegExp to match the element.
     * @param text - The text to type into the element.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @example
     * await actionHelper.enterText('.my-input', 'Hello World');
     */
    async enterText(selector: string | RegExp, text: string, index: number = 0) {
        const element = await this.getElement(selector, index);
        await element.fill(text);
    }

    /**
     * Enters the specified text into an element located by the given selector.
     *
     * Waits for the element to become visible before filling it with the provided text.
     * Optionally, an index can be specified to target a specific element if multiple elements match the selector.
     * The timeout for waiting for the element to become visible can also be customized.
     *
     * @param selector - The selector string used to locate the element.
     * @param text - The text to enter into the located element.
     * @param index - (Optional) The index of the element to target if multiple elements match the selector. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000ms.
     * @returns A promise that resolves when the text has been entered.
     */
    async enterTextByLocator(selector: string, text: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        await element.fill(text);
    }

    /**
     * Types text into an input element identified by its ARIA role and accessible name.
     *
     * @param role - The ARIA role of the element (e.g., 'textbox', 'combobox').
     * @param selector - The accessible name or RegExp to match the element.
     * @param text - The text to type into the element.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     *
     * @example
     * await actionHelper.typeByRole('textbox', 'Username', 'myuser');
     */
    async typeByRole(role, selector: string | RegExp, text: string, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector }).nth(index);
        await elements.waitFor({
            state: "visible", timeout
        });
        await elements.fill(text, { timeout });
    }

    /**
     * Types text into a textbox using its TestId.
     *
     * @param locator - The TestId or regular expression to match the element.
     * @param text - The text to type into the element.
     * @param index - (Optional) The zero-based index of the matching element. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     *
     * @example
     * await actionHelper.typeByTestId('username-input', 'myuser');
     */
    async typeByTestId(locator: string | RegExp, text: string, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({ state: "visible", timeout });
        await element.fill(text, { timeout });
    }

    /**
     * Clicks an element using its TestId.
     *
     * @param locator - The TestId or regular expression to match the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @throws Will throw an error if the element is not found or if any error occurs while clicking the element.
     *
     * @example
     * ```typescript
     * await actionHelper.clickByTestId('submit-button');
     * ```
     */
    async clickByTestId(locator: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        await element.click({ timeout });
        await this.waitforLoadPage();
    }

    /**
     * Selects an option from a <select> element or list using a selector and value.
     *
     * @param selector - The CSS selector or RegExp to locate the <select> element.
     * @param value - The value to select from the list.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @throws Will throw an error if the element is not found.
     *
     * Example usage:
     *   await actionHelper.selectFromList('.my-select', 'optionValue');
     */
    async selectFromList(selector: string | RegExp, value: string, index: number = 0) {
        const element = await this.getElement(selector, index);
        await element.selectOption(value);
    }

    /**
     * Retrieves the text content of an element using a locator.
     *
     * @param selector - The selector used to locate the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the text content of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the text content.
     *
     * @example
     * ```typescript
     * const text = await actionHelper.getTextByLocator('.my-selector');
     * ```
     */
    async getTextByLocator(selector, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return await element.textContent({ timeout });
    }

    /**
     * Retrieves the input value of an element identified by its role and selector.
     * 
     * @param role - The ARIA role of the element to locate.
     * @param selector - The name or regular expression used to identify the element.
     * @param index - The index of the element in case multiple elements match the selector. Defaults to 0.
     * @param timeout - The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the input value of the found element.
     * @throws An error if the element is not found or does not become visible within the specified timeout.
     */
    async getInputValueByLocator(selector, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return await element.inputValue({ timeout });
    }

    /**
     * Retrieves the inner text of an element using a locator.
     *
     * @param selector - The selector used to locate the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the inner text of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the inner text.
     *
     * @example
     * ```typescript
     * const text = await actionHelper.getInnerTextByLocator('.my-selector');
     * ```
     */
    async getInnerTextByLocator(selector, index = 0, timeout = 5000) {
        try {
            const element = this.page.locator(selector).nth(index);
            await element.waitFor({ state: 'visible', timeout });
            return await element.innerText({ timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting inner text for selector: ${selector}`));
            throw new Error(`Failed to get inner text: ${error.message}`);
        }
    }

    /**
     * Retrieves the text content of an element using a selector (string or RegExp) and index.
     * Uses getElement utility to find the element, then returns its text content.
     *
     * @param selector - The CSS selector (string) or RegExp to match elements.
     * @param index - The index of the element to retrieve (0-based). Defaults to 0.
     * @param timeout - The maximum time to wait for the element's text content, in milliseconds. Defaults to 5000.
     * @returns The text content of the found element.
     * @throws Error if the element is not found.
     *
     * Example usage:
     *   const text = await actionHelper.getText('.my-class', 0);
     */
    async getText(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        return element.textContent({ timeout });
    }

    /**
     * Retrieves the text content of an element identified by its ARIA role and selector.
     * 
     * @param role - The ARIA role of the element to locate (e.g., 'button', 'textbox').
     * @param selector - The name or regular expression used to identify the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the text content of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the text content.
     *
     * @example
     * ```typescript
     * const text = await actionHelper.getTextByRole('button', 'Submit');
     * ```
     */
    async getTextByRole(role, selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByRole(role, { name: selector }).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return await element.textContent({ timeout });
    }

    /**
     * Retrieves the input value of an element identified by its ARIA role and selector.
     *
     * @param role - The ARIA role of the element to locate (e.g., 'textbox', 'combobox').
     * @param selector - The name or regular expression used to identify the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the input value of the found element.
     * @throws An error if the element is not found or does not become visible within the specified timeout.
     *
     * @example
     * ```typescript
     * const value = await actionHelper.getInputValueByRole('textbox', 'Username');
     * ```
     */
    async getInputValueByRole(role, selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByRole(role, { name: selector }).nth(index);
        await element.waitFor({ state: 'visible', timeout });
        return await element.inputValue({ timeout });
    }

    /**
     * Retrieves the text content of an element identified by its TestId.
     * 
     * @param selector - The TestId or regular expression to match the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the text content of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the text content.
     *
     * @example
     * ```typescript
     * const text = await actionHelper.getTextByTestId('username-label');
     * ```
     */
    async getTextByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return element.textContent({ timeout });
    }

    /**
     * Retrieves the input value of an element identified by its TestId.
     *
     * @param selector - The TestId or regular expression to match the element.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the input value of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the input value.
     *
     * @example
     * ```typescript
     * const value = await actionHelper.getInputValueByTestId('username-input');
     * ```
     */
    async getInputValueByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return element.inputValue({ timeout });
    }

    /**
     * Retrieves the inner text of an element identified by its visible text content.
     *
     * @param selector - The text or regular expression to match the element's visible text.
     * @param index - (Optional) The zero-based index of the matching element to select. Defaults to 0.
     * @param timeout - (Optional) The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the inner text of the matched element.
     * @throws Will throw an error if the element is not found or if any error occurs while retrieving the inner text.
     *
     * @example
     * ```typescript
     * const text = await actionHelper.getInnerTextByText('Submit');
     * ```
     */
    async getInnerTextByText(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByText(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return await element.innerText({ timeout });
    }

    /**
     * Retrieves the text content of an element identified by its text content.
     * 
     * @param selector - The text or regular expression used to locate the element.
     * @param index - The index of the element in case multiple elements match the selector. Defaults to 0.
     * @param timeout - The maximum time to wait for the element to become visible, in milliseconds. Defaults to 5000.
     * @returns A promise that resolves to the text content of the found element.
     * @throws An error if the element is not found or does not become visible within the specified timeout.
     */
    async getTextContentByText(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByText(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout
        });
        return await element.textContent({ timeout });
    }

    /**
     * Retrieves an element handle from the page based on a selector and index.
     * 
     * This is the main utility method used by other methods (e.g., check, selectFromList)
     * to locate and return an element handle for further actions.
     * 
     * @param selector - The CSS selector (string) or RegExp to match elements.
     * @param index - The index of the element to retrieve (0-based).
     * @returns The element handle at the specified index.
     * @throws Error if no elements are found or if the index is out of bounds.
     * 
     * Example usage:
     *   const element = await actionHelper.getElement('.my-class', 0);
     *   await element.click();
     */
    async getElement(selector: string | RegExp, index: number) {
        let elements: string | any[];

        if (typeof selector === 'string') {
            // If selector is a string, use it directly to find all matching elements
            elements = await this.page.$$(selector);
        } else {
            // If selector is a RegExp, use its source to find all matching elements
            elements = await this.page.$$(selector.source);
        }

        if (elements.length === 0) {
            throw new Error(`No elements found for selector: ${selector}`);
        } else if (index >= elements.length) {
            throw new Error(`Index out of bounds for selector: ${selector}. Found ${elements.length} elements but index ${index} was requested.`);
        } else {
            return elements[index];
        }
    }

    // This method converts a data table to an array of steps.
    /**
     * Converts a Cucumber DataTable object to an array of strings, where each string
     * represents the first cell of each row in the DataTable.
     *
     * @param dataTable - The DataTable object, typically provided by Cucumber.js step definitions.
     *                    It is expected to have a `rows()` method that returns an array of row arrays.
     * @returns An array of strings containing the first cell from each row of the DataTable.
     * @throws Error if the DataTable is empty or invalid.
     */
    async dataTableToArray(data_table) {
        if (!data_table || !data_table.rows || !data_table.rows().length) {
            throw new Error("DataTable is empty or invalid.");
        }
        let steps = [];
        for (let i = 0; i < data_table.rows().length; i++) {
            steps.push(data_table.rows()[i][0]);
        }
        return steps;
    }

    /** PDF Validation via Filepath
     * Validates the content of a PDF file.
     * @param pdf_path - The path to the PDF file.
     * @param expected_text - The text expected to be found in the PDF.
     * @returns A promise that resolves to true if the expected text is found, false otherwise.
     */
    async validatePdfContentViaFilepath(pdf_path: string, expected_text: string): Promise<boolean> {
        const dataBuffer = fs.readFileSync(pdf_path);
        const data = await pdfParse(dataBuffer);
        return data.text.includes(expected_text);
    }

    /**
     * Intercepts the PDF API response and validates its content.
     * @param api_endpoint - The unique part of the PDF API URL (e.g., '/api/CreateManualDispenseBatchTicketPdf').
     * @param expectedText - The text expected to be found in the PDF.
     * @returns void (throws if validation fails)
     * 
     * Use this method once you make the trigger, like clicking Manual Dispense button which will trigger the pdf generation 
     */
    async getPdfContentFromApi(api_endpoint: string, method: string = 'GET', status_code: number = 200) {
        // Wait for the PDF API response after triggering the PDF generation (e.g., clicking a button)
        const pdfBuffer = await this.waitForBffResponse(api_endpoint, method, status_code, 30000, true);
        // Parse the PDF content
        const data = await pdfParse(pdfBuffer);
        //console.log('Parsed PDF', data.text); // For debugging
        return data
    }

    /**
     * Switches to a browser tab by its index.
     *
     * This method retrieves all open tabs (pages) in the current browser context,
     * logs their URLs for debugging, and brings the tab at the specified index to the front.
     * Throws an error if the index is invalid or the tab does not exist.
     *
     * @param tab_index - The index of the tab to switch to (0-based).
     * @returns The Playwright Page object for the switched tab.
     * @throws An error if the tab index is invalid or the tab is not found.
     */
    async switchTabByIndex(tab_index: number) {
        // Get all pages (tabs)
        const pages = this.page.context().pages();
        pages.forEach((p, i) => console.log(`Tab ${i}: ${p.url()}`));
        if (tab_index < 0 || tab_index >= pages.length) {
            throw new Error(`Invalid tab index: ${tab_index}. Available tabs: ${pages.length}`);
        }
        // Switch to the tab at the specified index
        const targetTab = pages[tab_index];
        if (!targetTab) {
            throw new Error(`Tab not found at index: ${tab_index}`);
        }
        // Bring the target tab to the front and perform actions
        await targetTab.bringToFront();
        console.log('[AUT]', `Switched to tab at index ${tab_index}: ${await targetTab.title()}`);
        return targetTab;
    }

    /**
     * Clicks a button that opens a new window/tab and verifies the new window's title.
     * Closes the new window after validation.
     * @param expected_title - The expected title of the new window.
     * @param button_selector - The selector for the button that triggers the new window.
     */
    async verifyNewWindowTitleAndCloseWindow(expected_title: string, button_selector: string) {
        // Wait for the new page to open after clicking the button
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            this.clickByLocator(button_selector)
        ]);
        await newPage.waitForLoadState('load', { timeout: 30000 });

        // Retry getting the title up to 3 times in case of timing issues
        let actualTitle: string;
        for (let i = 0; i < 3; i++) {
            try {
                actualTitle = await newPage.title();
                if (actualTitle) break;
            } catch (err) {
                if (i === 2) throw new Error(`Failed to get new window title after 3 attempts: ${err.message}`);
                await newPage.waitForTimeout(1000);
            }
        }

        if (actualTitle !== expected_title) {
            await newPage.close();
            throw new Error(`Expected title "${expected_title}", but got "${actualTitle}"`);
        }
        console.log(chalk.green(`New window title validated: "${actualTitle}"`));
        await newPage.close();
    }

    /**
     * Closes a browser tab by its index.
     * 
     * @param tab_index - The index of the tab to close (0-based).
     * If only one tab is open, no action is taken.
     * Logs the tab title before closing.
     */
    async closeTab(tab_index: number) {
        const pages = this.page.context().pages();
        const targetTab = pages[tab_index];
        if (pages.length > 1) {
            console.log('[AUT]', `Closing tab with title: ${await targetTab.title()}`);
            await targetTab.close();
        } else {
            console.log('[AUT]', 'Only one tab is open, no tabs to close.');
        }
    }

    /**
     * Closes all extra browser tabs except the main one (index 0).
     *
     * This method iterates through all open tabs in the current browser context,
     * closes every tab except the first (main) tab, and brings the main tab to the front.
     * Logs actions for debugging purposes.
     *
     * @returns A promise that resolves when all extra tabs are closed and the main tab is focused.
     */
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

    /**
     * Retrieves a token from the UI and stores it in a file.
     * 
     * @param key - The key used to retrieve the token from session storage.
     * @param file_name - The name of the file where the token will be stored.
     * @param property - The property name under which the token will be stored in the file. Defaults to 'token'.
     */
    async getAndStoreTokenUI(key: string, file_name: string, property = 'token') {
        await this.waitforLoadPage()
        //const session = await this.page.context().storageState()
        const token = await this.page.evaluate((storageKey) => {
            return sessionStorage.getItem(storageKey);
        }, key);
        await storeResponse(property, file_name, token)
        //return sessionData;
    }

    /**
     * This method verifies if a file has been downloaded successfully.
     * 
     * @param file_name - The name of the file to verify.
     * @throws An error if the file is not found in the 'downloads' directory.
     */
    async verifyFileDownload(file_name: string) {
        const filePath = path.join('downloads', file_name);
        // Verify the file exists
        if (!fs.existsSync(filePath)) {
            throw (new Error(`File not found: ${filePath}`));
        }
        console.log('[AUT]', `File found successfully: ${filePath}`);
    }


    /**
     * This method downloads a file using a locator and returns its path.
     * 
     * @param locator - The locator used to identify the element that triggers the download.
     * @param timeout - The maximum time to wait for the download event, in milliseconds. Defaults to 25000.
     * @returns The path of the downloaded file.
     * @throws An error if the download event does not occur within the specified timeout.
     */
    async downloadFile(locator: any, timeout = 25000) {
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

    /**
     * Captures and logs the current URL of the page.
     *
     * This asynchronous helper method retrieves the current URL from the page instance
     * and logs it to the console with the '[AUT]' prefix for debugging or tracking purposes.
     *
     * @returns A promise that resolves when the URL has been logged.
     */
    async captureURL() {
        const current_url = await this.page.url();
        console.log('[AUT]', current_url);
    }

    /**
     * Reloads the current page and waits for the page to finish loading.
     *
     * This method performs a page reload with a timeout of 30 seconds,
     * then calls `waitforLoadPage` to ensure the page is fully loaded
     * before proceeding.
     *
     * @returns A promise that resolves when the page has been reloaded and loaded completely.
     */
    async reloadPage() {
        await this.page.reload({ timeout: 30000 });
        await this.waitforLoadPage()
    }

    /**
     * Uploads a file using an <input type="file"> element and verifies the file name appears in the UI.
     * 
     * @param file_path - The path to the file to upload (relative or absolute).
     * @throws An error if the file name is not found in the UI after upload.
     */
    async uploadFile(file_path: string): Promise<void> {
        // Set the file for the input[type="file"] element
        await this.page.setInputFiles('input[type="file"]', file_path);
        // Extract the file name from the file path
        const fileName = path.basename(file_path);
        // Verify the file name appears in the UI (adjust selector as needed)
        expect(await this.getTextByLocator('[class="file-name"]')).toContain(fileName);
    }

    /**
     * Presses a specified key on the keyboard.
     *
     * @param press - The name of the key to press (e.g., 'Enter', 'ArrowDown', 'Tab').
     * @returns A promise that resolves when the key press is complete.
     *
     * @example
     * await actionHelper.pressKeyboard('Enter');
     */
    async pressKeyboard(press: string) {
        await this.page.keyboard.press(press);
    }

    /**
     * Retrieves a Playwright Locator for a given element name from a page object.
     * 
     * @param classobj - The page object instance containing the getElements() method.
     * @param name - The key/name of the element to retrieve from the page object's elements.
     * @returns A Playwright Locator for the specified element.
     * @throws An error if the selector is not found in the page object's elements.
     */
    async getLocator(page_path, name) {
        const pageObj = await createPageObject(this.page, page_path)
        const selector = pageObj.Elements[name];// as keyof typeof className.Elements
        if (!selector) throw new Error(`Locator '${name}' not found in Elements.`);
        return this.page.locator(selector);
    }

    /**
     * Retrieves the total row count from a table.
     * 
     * @param selector - The locator for the element containing the total row count (e.g., "1-10 of 330").
     * @returns The total number of rows as a number.
     * @throws An error if the text cannot be retrieved from the locator.
     * 
     * Example: If the text is "1-10 of 330", this method will return 330.
     */
    async getTotalRowCount(selector): Promise<number> { // for pmp
        const text = await this.getTextByLocator(selector);
        if (!text) {
            throw new Error(`Failed to retrieve text from locator: ${selector}`);
        }
        // Extract the last number from the string (e.g., "1-10 of 330" -> 330)
        const match = text.match(/\d+$/);
        return match ? parseInt(match[0]) : 0;
    }

    /**
     * Retrieves the first number found in the text content of the element matching the given selector.
     *
     * This method is typically used to extract the starting number from a pagination summary,
     * such as "1-10 of 30", where it would return 1.
     *
     * @param selector - The selector used to locate the element on the page. Should be a string compatible with Playwright's locator.
     * @returns A promise that resolves to the first number found in the element's text content, or 0 if no number is found.
     * @throws Will throw an error if the element is not found or if its text content cannot be retrieved.
     */
    async getFirstNumPerPage(selector, timeout: number = 5000): Promise<number> {
        const element = this.page.locator(selector);
        await element.waitFor({
            state: "visible", timeout
        });
        const text = await element.textContent();
        console.log(text)
        if (!text) {
            throw new Error(`Failed to retrieve text content from locator: ${selector}`);
        }
        const match = text.match(/\d+/); // Extract first number (e.g., 1)
        // 1-10 of 30
        return match ? parseInt(match[0]) : 0;
    }

    /**
     * Retrieves the number of rows displayed per page from a table's pagination summary.
     *
     * This method is typically used to extract the second number from a pagination summary,
     * such as "1-10 of 30", where it would return 10.
     *
     * @param selector - The selector used to locate the element on the page. Should be a string compatible with Playwright's locator.
     * @returns A promise that resolves to the number of rows per page, or 0 if not found.
     * @throws Will throw an error if the element is not found or if its text content cannot be retrieved.
     */
    async getRowsPerPage(selector, timeout: number = 5000): Promise<number> {
        const elements = this.page.locator(selector);
        await elements.waitFor({
            state: "visible", timeout
        });
        const text = await elements.textContent();
        if (!text) {
            throw new Error(`Failed to retrieve text from locator: ${elements}`);
        }
        const match = text.match(/\d+/g);
        // If only one number is found (e.g., text is just "25"), return that number
        if (match && match.length === 1) {
            return parseInt(match[0]);
        }
        // If multiple numbers are found (e.g., "1-25 of 100"), return the second number
        return match && match.length > 1 ? parseInt(match[1]) : 0;
    }

    /**
     * Sets the number of rows per page in a paginated table by interacting with a dropdown.
     *
     * @param selector - The selector used to locate the pagination dropdown element.
     * @param value - The number of rows to select per page.
     * @throws Will throw an error if the pagination dropdown or the specified value option is not found.
     * @remarks
     * - This method assumes that the dropdown options have a `data-value` attribute matching the desired value.
     * - Waits for the page to finish loading after changing the rows per page.
     */
    async setRowsPerPage(selector, value: number) { //for pmp
        // const paginationDropdown = this.page.locator(selector);
        // if (!(await paginationDropdown.count())) {
        //     throw new Error('Pagination dropdown not found.');
        // }
        // await paginationDropdown.click();
        await this.clickByLocator(selector);

        const valueOption = this.page.locator(`[data-value="${value}"]`);
        if (!(await valueOption.count())) {
            throw new Error(`Option with value "${value}" not found.`);
        }
        await valueOption.click();

        await this.waitforLoadPage();
    }

    /**
     * Validates pagination functionality in a table.
     *
     * This method checks that pagination works as expected by:
     *  - Setting the rows per page to each expected option.
     *  - Navigating through all pages using the "next" button.
     *  - Logging the current page range and total records.
     *  - Preventing infinite loops with a maxPages limit.
     *
     * @param get_row_selector - Selector for the element showing current rows per page.
     * @param get_total_row_selector - Selector for the element showing total row count.
     * @param per_page_selector - Selector for the pagination dropdown.
     * @param next_button - Selector or role name for the "next page" button.
     * @param number_selector - Selector for the element showing the row number on the current page.
     */
    async validatePagination(
        get_row_selector: string,
        get_total_row_selector: string,
        per_page_selector: string,
        next_button: string,
        number_selector: string,
    ) {
        // Log the current rows per page value
        console.log('[AUT]', `Current Rows Per Page: ${await this.getTextByLocator(get_row_selector)}`);
        // Get and log the total number of records
        const totalRecords = await this.getTotalRowCount(get_total_row_selector);
        console.log('[AUT]', `Total Records Available: ${totalRecords}`);

        // Define the pagination options to test (e.g., 25 rows per page)
        const expectedOptions = [25]; // Add more options as needed, e.g., [5, 10, 25]

        // Iterate over each pagination option
        for (const option of expectedOptions) {
            // Set the rows per page
            await this.setRowsPerPage(per_page_selector, option);
            await this.waitforLoadPage(); // Wait for UI update

            // If the option is greater than total records, log a message
            if (option > totalRecords) {
                console.log('[AUT]', `Option ${option} is not valid (only ${totalRecords} records available)`);
            }

            // Navigate through all pages using the "next" button
            const maxPages = 100; // Prevent infinite loops
            let pageCount = 0;
            while (await assertHelper.isEnabledByRole('button', next_button) === true && pageCount < maxPages) {
                await this.clickByRole('button', next_button);
                await this.waitforLoadPage();
                pageCount++;
                // If the "next" button is disabled, we've reached the last page
                if (await assertHelper.isDisabledByRole('button', next_button) === true) {
                    const start = await this.getFirstNumPerPage(number_selector);
                    const end = await this.getRowsPerPage(number_selector);
                    console.log('[AUT]', `Reached last page for rows per page: ${option} displaying: ${start}-${end} of ${totalRecords}`);
                    break;
                }
            }
            // Warn if the maxPages limit was reached (possible infinite loop)
            if (pageCount === maxPages) {
                console.warn('[AUT] Pagination stopped after maxPages limit to prevent infinite loop.');
            }
        }
    }

    /**
     * Clears text if present from the textbox using a selector (string or RegExp).
     *
     * @param selector - The CSS selector (string) or RegExp to match the element.
     */
    async clearTextIfPresent(selector) {
        const element = this.page.locator(selector);
        const current = await element.inputValue();
        if (!current.trim()) return;
        await element.fill('');
    }
}