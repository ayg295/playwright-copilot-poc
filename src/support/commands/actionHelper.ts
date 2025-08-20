import { expect, Page } from "@playwright/test";
import { storeResponse } from "./JsonHelper";
import fs from "fs";
import path from 'path';
import chalk from "chalk";
import { createPageObject } from "./getPages";
const { performance } = require('perf_hooks');

export default class ActionHelper {
    // constructor(private page: Page) { }
    baseUrl: string;
    cellValue: string;
    start: any;
    page: Page;

    constructor(page: Page) {
        this.baseUrl = process.env.BASEURL;
        this.page = page;
    }
    private Element = {
    }

    // Custom wait
    async customWait(seconds: number) {
        const duration = seconds * 1000; // Convert seconds to milliseconds
        await this.page.waitForTimeout(duration);
    }

    // This method waits for the page to load completely by checking various states and elements.
    async waitforLoadPage(timeout = 60000) {
        try {
            await Promise.all([
                //await this.page.waitForLoadState('domcontentloaded', { timeout: 25000 }),
                // await this.page.waitForLoadState('networkidle', { timeout: 25000 }),
                await this.page.waitForLoadState('domcontentloaded', { timeout: timeout }).catch(err => {
                    console.error(chalk.red(`Error during load state: ${err.message}`));
                    throw new Error('Page load state failed.');
                }),
                // Ensure JS execution is done
                await this.page.waitForFunction(() => document.readyState === 'complete').catch(err => {
                    console.error(chalk.red(`Error during JS execution check: ${err.message}`));
                    throw new Error('Document ready state check failed.');
                }),
                // Confirm key elements exist
                await this.page.waitForSelector('body', { state: 'attached', timeout: 35000 }).catch(err => {
                    console.error(chalk.red(`Error during body selector check: ${err.message}`));
                    throw new Error('Body element not found.');
                }),
                await this.page.waitForTimeout(3000) // Extra buffer time
            ]);
        } catch (error) {
            console.error(chalk.red(`Error during page load process: ${error.message}`));
            throw error;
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
        console.log(`Time taken: ${chalk.blue((end - this.start).toFixed(2))} ms`)
    }

    // Wait for a selector to appear
    async waitForSelector(selector: string, timeout: number = 5000) {
        await this.page.waitForSelector(selector, { timeout });
    }


    /**
     * Navigates the browser to the specified page URL by appending it to the base URL.
     * Waits for the DOM content to be fully loaded before proceeding.
     * 
     * @param pageUrl - The relative URL of the page to navigate to.
     * @returns A promise that resolves once the navigation and page load are complete.
     * Ex:formulasearch will be www.paintmixerpro.com/formulasearch
     */
    async goto(pageUrl: string) {
        const url = `${this.baseUrl}${pageUrl}`
        console.log('[AUT]', "Navigating to: " + url)
        await this.page.goto(url, { waitUntil: "domcontentloaded" });
        await this.waitforLoadPage();
    }


    /**
     * Navigates to a specific URL with a timeout and handles errors during navigation.
     * 
     * @param pageUrl - The URL to navigate to.
     * @param timeout - The maximum time to wait for the navigation to complete, in milliseconds. Defaults to 30000.
     * @throws An error if the navigation or page load process fails.
     */    
    async navigateTo(pageUrl: string, timeout = 15000) {
        try {
            await this.page.goto(pageUrl, { timeout: timeout });
            await this.waitforLoadPage();
        } catch (error) {
            console.error(chalk.red(`Error during navigation to ${pageUrl}: ${error.message}`));
            throw error;
        }
    }

    //menuitem, button, cell, option, heading, link, listbox, combobox, textbox
    // click any element using Role 
    async clickByRole(role, selector: string | RegExp, option?: boolean, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector, exact: option }).nth(index);
        await elements.waitFor({
            state: "visible", timeout: timeout
        });
        if (!(await elements.count())) {
            throw new Error(`Element not found for role: ${role}, selector: ${selector}, index: ${index}`);
        }
        await elements.click({ timeout: timeout });
        await this.waitforLoadPage();
    }

    // This method presses keyboard keys sequentially.
    async pressArrowWithEnter(key = 'ArrowDown', key2 = 'Enter') {
        await this.page.keyboard.press(key);
        await this.page.waitForTimeout(100)
        await this.page.keyboard.press(key2);
    }

    // Click any element $() is ElementHandles
    async click(selector: string | RegExp, index = 0, timeout = 5000) {
        await this.waitforLoadPage()
        const element = await this.getElement(selector, index);
        await element.click({ timeout: timeout });
    }

    // Click any element using Locator
    async clickByLocator(selector: string, index = 0, timeout = 5000) {
        await this.waitforLoadPage();
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        await element.click({ timeout: timeout });
    }

    // Click any element based on its text content.
    async clickByText(name: string | RegExp, index = 0, timeout = 5000) {
        await this.waitforLoadPage();
        const element = this.page.getByText(name).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for text: ${name} at index: ${index}`);
        }
        await element.click({ timeout: timeout });
    }

    // This method clicks a specific cell in a table based on its value.
    async clickAnyCellInTable(selector: string, obj: string, timeout = 5000) {
        await this.waitforLoadPage()
        const columnLocator = this.page.locator(selector); // Replace with actual locator 
        await this.page.waitForTimeout(1000);
        const rowCount = await columnLocator.count(); // Get the number of rows in the column
        let isFound = false;
        for (let i = 0; i < rowCount; i++) {
            const cellValue = await columnLocator.nth(i).innerText({ timeout: timeout }); // Get the text of the cell
            if (cellValue === obj) {
                console.log('[AUT]', `Found matching CellValue at row ${i}: ${cellValue}`);
                await this.page.waitForTimeout(1500);
                await columnLocator.nth(i).click({ timeout: timeout }); // Click on the matching cell
                await this.page.waitForTimeout(1000);
                isFound = true; // Set flag to true when match is found
                break; // Exit the loop after clicking the first match
            } else {
                const loggedRequests = new Set<string>(); // Avoid duplicate logging
                const errorMessage = `Matching ${obj} not exist`
                if (cellValue !== obj && !loggedRequests.has(errorMessage)) {
                    loggedRequests.add(errorMessage);
                    console.log('[AUT]', errorMessage)
                }
            }
        }
        if (!isFound) {
            throw new Error(`Object '${obj}' not found in the table.`);
        }
    }

    // This method retrieves the row index of a cell in a table based on its value.
    async getRowIndexByLocatorAndObj(selector: string, obj: string, timeout = 30000) {
        await this.page.waitForTimeout(500);
        const columnLocator = this.page.locator(selector); // Replace with actual locator 
        if (!(await columnLocator.count())) {
            throw new Error(`No elements found for selector: ${selector}`);
        }
        await this.page.waitForTimeout(500);
        const rowCount = await columnLocator.count(); // Get the number of rows in the column
        await this.page.waitForTimeout(500);
        for (let i = 0; i < rowCount; i++) {
            try {
                this.cellValue = await columnLocator.nth(i).innerText({ timeout: timeout }); // Get the text of the cell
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
        await this.waitforLoadPage();
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout: timeout
        });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        return element;
    }

    // This method checks a checkbox using a selector and index.
    async check(selector: string | RegExp, index: number = 0, timeout = 5000) {
        let element;
        try {
            element = await this.getElement(selector, index);
        } catch (error) {
            console.error(chalk.red(`Error: Element not found for selector: ${selector} at index: ${index}`));
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }

        const isChecked = await element.isChecked({ timeout: timeout });
        if (!isChecked) {
            await element.check({ timeout: timeout });
            console.log('[AUT]', `Checked ${await element.innerText()}`);
        }
    }

    // This method unchecks a checkbox using a selector and index.
    async uncheck(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        if (!element) {
            console.error(chalk.red(`Element not found for selector: ${selector} at index: ${index}`));
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        const isChecked = await element.isChecked({ timeout: timeout });
        if (isChecked) {
            await element.uncheck({ timeout: 5000 });
            console.log('[AUT]', `UnChecked ${await element.textContent()}`);
        }
    }

    // This method checks a checkbox using its role and selector.
    async checkByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for role: 'checkbox', selector: ${selector}`));
            throw new Error(`Element not found for role: 'checkbox', selector: ${selector}`);
        }
        await element.setChecked(true, { timeout: timeout });
        expect(element).toBeChecked();
        console.log('[AUT]', `Checked ${await element.textContent()}`);
    }

    // This method unchecks a checkbox using its role and selector.
    async uncheckByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for role: 'checkbox', selector: ${selector}`));
            throw new Error(`Element not found for role: 'checkbox', selector: ${selector}`);
        }
        await element.setChecked(false, { timeout: timeout });
        expect(element).not.toBeChecked();
        console.log('[AUT]', `UnChecked ${await element.textContent()}`);
    }

    // This method unchecks a checkbox using its TestId.
    async uncheckByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for TestId: ${selector}`));
            throw new Error(`Element not found for TestId: ${selector}`);
        }
        await element.setChecked(false, { timeout: timeout });
        expect(element).not.toBeChecked();
        console.log('[AUT]', `UnChecked ${await element.textContent()}`);
    }

    // This method checks a checkbox using its TestId.
    async checkByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for TestId: ${selector}`));
            throw new Error(`Element not found for TestId: ${selector}`);
        }
        await element.setChecked(true, { timeout: timeout });
        expect(element).toBeChecked();
        console.log('[AUT]', `Checked ${await element.textContent()}`);
    }

    // This method checks a checkbox using its locator.
    async checkByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for selector: ${selector}`));
            throw new Error(`Element not found for selector: ${selector}`);
        }
        if (element.uncheck) { await element.click(); }
        expect(element).toBeChecked();
        console.log(chalk.green(`Checked element: ${selector}`));
    }

    // This method unchecks a checkbox using its locator.
    async uncheckByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for selector: ${selector}`));
            throw new Error(`Element not found for selector: ${selector}`);
        }
        if (await element.isChecked()) {
            await element.click();
        }
        expect(element).not.toBeChecked();
        console.log('[AUT]', `Unchecked element: ${await element.textContent()}`);
    }

    // Type in to any textbox using Locator // some time unable to find element so use below enterTextByLocator
    async enterText(selector: string | RegExp, text: string, index: number = 0) {
        const element = await this.getElement(selector, index);
        await element.fill(text);
    }

    // This method types text into a textbox using a locator.
    async enterTextByLocator(selector: string, text: string, index: number = 0, timeout = 10000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.fill(text);
    }

    // If no other unique locator exists, fill in a text field by its label text
    async typeByText(name: string, text: string, index = 0, timeout = 5000) {
        const element = this.page.getByText(name).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for text: ${name} at index: ${index}`);
        }
        element.fill(text);
    }

    //menuitem, button, cell, option, heading, link, listbox, combobox, textbox
    // This method types text into a textbox using its role and selector.
    async typeByRole(role, selector: string | RegExp, text: string, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector }).nth(index);
        await elements.waitFor({
            state: "visible", timeout: timeout
        });
        if (!(await elements.count())) {
            throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
        }
        await elements.fill(text, { timeout: timeout });
        // await this.waitforLoadPage();
    }
    // This method types text into a textbox using its TestId.
    async typeByTestId(locator: string | RegExp, text: string, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({ state: "visible", timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for TestId: ${locator}`);
        }
        await element.fill(text, { timeout: timeout });
    }

    // This method clicks an element using its TestId.
    async clickByTestId(locator: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({
            state: "visible", timeout: timeout
        });
        if (!(await element.count())) {
            throw new Error(`Element not found for TestId: ${locator}`);
        }
        await element.click({ timeout: timeout });
    }

    // Select option or list using this.page.$$
    async selectFromList(selector: string | RegExp, value: string, index: number = 0) {
        const element = await this.getElement(selector, index);
        if (!element) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        await element.selectOption(value);
    }

    //Get textContent using Locator
    async getTextByLocator(selector, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        return await element.textContent({ timeout: timeout });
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
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        return await element.inputValue({ timeout: timeout });
    }

    // This method retrieves the inner text of an element using a locator.
    async getInnerTextByLocator(selector, index = 0, timeout = 5000) {
        try {
            const element = this.page.locator(selector).nth(index);
            await element.waitFor({ state: 'visible', timeout: timeout });
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            return await element.innerText({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting inner text for selector: ${selector}`));
            throw new Error(`Failed to get inner text: ${error.message}`);
        }
    }

    //Get Text using Locator ($$) and Regex
    async getText(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        if (!element) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        return element.textContent({ timeout: timeout });
    }

    //Get Text using Role
    async getTextByRole(role, selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByRole(role, { name: selector }).nth(index);
            await element.waitFor({ state: 'visible', timeout: timeout });
            if (!(await element.count())) {
                throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
            }
            return await element.textContent({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting text content for role: ${role}, selector: ${selector}`));
            throw new Error(`Failed to get text content: ${error.message}`);
        }
    }

    //Get inputValue using Role
    async getInputValueByRole(role, selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByRole(role, { name: selector }).nth(index);
            await element.waitFor({ state: 'visible', timeout: timeout });
            if (!(await element.count())) {
                throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
            }
            return await element.inputValue({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting input value for role: ${role}, selector: ${selector}`));
            throw new Error(`Failed to get input value: ${error.message}`);
        }
    }

    //Get Text using TestId
    async getTextByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        await element.waitFor({
            state: "visible", timeout: timeout
        });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        return element.textContent({ timeout: timeout });
    }

    //Get inputValue using TestId
    async getInputValueByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByTestId(selector).nth(index);
            await element.waitFor({
                state: "visible", timeout: timeout
            });
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            return element.inputValue({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting input value for selector: ${selector}`));
            throw new Error(`Failed to get input value: ${error.message}`);
        }
    }

    //innerText returns the visible text contained in a node, while textContent returns the full text
    async getInnerTextByText(selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByText(selector).nth(index);
            await element.waitFor({
                state: "visible", timeout: timeout
            });
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            return await element.innerText({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting Inner text for selector: ${selector}`));
            throw new Error(`Failed to get Ineer text: ${error.message}`);
        }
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

    async gettextContentByText(selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByText(selector).nth(index);
            await element.waitFor({
                state: "visible", timeout: timeout
            });
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            return await element.textContent({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting text content for selector: ${selector}`));
            throw new Error(`Failed to get text content: ${error.message}`);
        }
    }

    // Main getElement method used in the above few methods to get locator
    // example: check method selectFromList use the below to locate element
    async getElement(selector: string | RegExp, index: number) {
        let elements: string | any[];

        if (typeof selector === 'string') {
            elements = await this.page.$$(selector);
        } else {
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
    async dataTableToArray(dataTable) {
        if (!dataTable || !dataTable.rows || !dataTable.rows().length) {
            throw new Error("DataTable is empty or invalid.");
        }
        let steps = [];
        for (let i = 0; i < dataTable.rows().length; i++) {
            steps.push(dataTable.rows()[i][0]);
        }
        return steps;
    }

    //Switch between TABS based on index provide
    async switchTabByIndex(tabIndex: number) {
        // Get all pages (tabs)
        const pages = this.page.context().pages();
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

    // Close tabs based on Index. 
    // If you have two tabs opened close second one index starts from 0 so closing second tab is 1
    async closeTab(tabIndex) {
        const pages = this.page.context().pages();
        const targetTab = pages[tabIndex];
        if (pages.length > 1) {
            console.log('[AUT]', `Closing tab with title: ${await targetTab.title()}`);
            await targetTab.close();
        } else {
            console.log('[AUT]', 'Only one tab is open, no tabs to close.');
        }
    }

    // This method closes all extra tabs except the main one.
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
     * @param fileName - The name of the file where the token will be stored.
     * @param property - The property name under which the token will be stored in the file. Defaults to 'token'.
     */
    async getTokenUI(key: string, fileName: string, property = 'token') {
        await this.waitforLoadPage()
        //const session = await this.page.context().storageState()
        const token = await this.page.evaluate((storageKey) => {
            return sessionStorage.getItem(storageKey);
        }, key);
        await storeResponse(property, fileName, token)
        //return sessionData;
    }

    /**
     * This method verifies if a file has been downloaded successfully.
     * 
     * @param fileName - The name of the file to verify.
     * @throws An error if the file is not found in the 'downloads' directory.
     */    async verifyFileDownload(fileName: string) {
        const filePath = path.join('downloads', fileName);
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
            this.page.waitForEvent('download', { timeout: timeout }),
            // Click the element identified by the locator to start the download.
            this.page.click(`#${locator}`, { timeout: timeout }),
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

    async captureURL() {
        const current_url = await this.page.url();
        console.log('[AUT]', current_url);
    }

    async reloadPage() {
        await this.page.reload({ timeout: 30000 });
        await this.waitforLoadPage()
    }

    async takeScreenshot({ pickle }) {
        const name = await this.page.title();
        await this.page.screenshot({
            path: `utils/screenshots/${name + "--" + pickle.name}.png`,
            fullPage: true,
            timeout: 3000,
            type: 'png'
        })
    }

    async pressKeyboard(press) {
        await this.page.keyboard.press(press)
    }

    // // get locator of any Page class using the ClassPage Path and element Name/key 
    async getLocator(pagePath, name) {
        const pageObj = await createPageObject(this.page, pagePath)
        const selector = pageObj.Elements[name];// as keyof typeof className.Elements
        if (!selector) throw new Error(`Locator '${name}' not found in Elements.`);
        return this.page.locator(selector);
    }
}
