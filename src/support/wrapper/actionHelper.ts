import { expect, Page } from "@playwright/test";
import { createPageObject, actionHelper } from "../pages/basePage";
import { storeResponse } from "./JsonHelper";
import fs from "fs";
import path from 'path';
import chalk from "chalk";
const { performance } = require('perf_hooks');
export default class ActionHelper {
    // constructor(private page: Page) { }
    page: Page;
    baseUrl: string;
    cellValue: string;
    start: any;

    constructor(page: Page) {
        this.page = page;
        this.baseUrl = process.env.BASEURL;
    }

    async getLocator(pagePath, name) {
        const pageObj = await createPageObject(this.page, pagePath)
        const selector = pageObj.Elements[name];// as keyof typeof className.Elements
        if (!selector) throw new Error(`Locator '${name}' not found in Elements.`);
        return this.page.locator(selector);
    }

    async forceWait(number: number) {
        await this.page.waitForTimeout(number);
    }

    // Wait for Network load to be completed and DOM is loaded completely
    async waitforLoadPage(timeout = 60000) {
        try {
            await Promise.all([
                //await this.page.waitForLoadState('domcontentloaded', { timeout: 25000 }),
                // await this.page.waitForLoadState('networkidle', { timeout: 25000 }),
                await this.page.waitForLoadState('load', { timeout: timeout }).catch(err => {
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

    async waitForApi(endpoint: any, method: string = 'POST', statusCode: number = 200, timeout = 80000) {
        const currentBaseUrl = new URL(this.page.url()).origin; // Extract base URL from page
        const fullUrl = `${currentBaseUrl}/api/${endpoint}`;
        await Promise.all([
            this.page.waitForRequest(async request => {
                request.url() === fullUrl && request.method() === method && (await request.response()).status() === statusCode, { timeout: timeout }
                // const status = (await request.response()).status();
                // if (status >= 400) {
                //     console.log(chalk.red(`Request Status: ${status} for - ${request.url()}`))
                // }
                return true
            })])
    }

    async clickAndWaitForApi(urlPart: string, classPage, locator) {
        const start = Date.now();
        const currentBaseUrl = new URL(this.page.url()).origin; // Extract base URL from page
        const fullUrl = `${currentBaseUrl}/api/${urlPart}`;
        const [response] = await Promise.all([
            this.page.waitForResponse(
                res => res.url().includes(fullUrl) && res.status() === 200, { timeout: 30000 }),
            (async () => {
                const selector = await actionHelper.getLocator(classPage, locator);
                await this.page.locator(`button:text("${selector}")`).click();
            })
        ]);
        const duration = Date.now() - start;
        console.log(`Request to "${urlPart}" completed in ${duration} ms`);
        return { response, duration };
    }

    async startTime() {
        this.start = performance.now();
    }

    async endTime() {
        await this.page.waitForLoadState()
        const end = performance.now();
        console.log(`Time taken: ${chalk.blue((end - this.start).toFixed(2))} ms`)
    }

    // current base url is PMP.
    async goto(pageUrl: string) {
        const url = `${this.baseUrl}${pageUrl}`
        console.log(chalk.green("Navigating to: " + url))
        await this.page.goto(url, { waitUntil: "domcontentloaded" });
        await this.waitforLoadPage();
    }

    async navigateTo(pageUrl: string, timeout = 15000) {
        try {
            await this.page.goto(pageUrl, { timeout: timeout });
            await this.waitforLoadPage();
            await this.page.waitForTimeout(4000)
        } catch (error) {
            console.error(chalk.red(`Error during navigation to ${pageUrl}: ${error.message}`));
            throw error;
        }
    }

    //menuitem, button, cell, option, heading, link, listbox, combobox, textbox
    // click any element using Role 
    async clickByRole(role, selector: string | RegExp, option?: boolean, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector, exact: option }).nth(index);
        if (!(await elements.count())) {
            throw new Error(`Element not found for role: ${role}, selector: ${selector}, index: ${index}`);
        }
        await elements.waitFor({
            state: "visible", timeout: timeout
        });
        await elements.click({ timeout: timeout });
        await this.waitforLoadPage();
    }

    async pressArrowWithEnter(key = 'ArrowDown', key2 = 'Enter') {
        await this.page.keyboard.press(key);
        await this.page.waitForTimeout(100)
        await this.page.keyboard.press(key2);
    }

    // Click any element $() is ElementHandles
    async click(selector: string | RegExp, index = 0, timeout = 5000) {
        await actionHelper.waitforLoadPage()
        const element = await this.getElement(selector, index);
        await element.click({ timeout: timeout });
    }

    // Click any element using Locator
    async clickByLocator(selector: string, index = 0, timeout = 5000) {
        await actionHelper.waitforLoadPage();
        const element = this.page.locator(selector).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.click({ timeout: timeout });
    }

    // Click any element using Locator
    async clickByText(name: string | RegExp, index = 0, timeout = 5000) {
        await actionHelper.waitforLoadPage();
        const element = this.page.getByText(name).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for text: ${name} at index: ${index}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.click({ timeout: timeout });
    }

    // Click any cell using Locator and Object like if you need to select UFN 123 then locator and obj = 123
    async clickAnyCellInTable(selector: string, obj: string, timeout = 5000) {
        await this.waitforLoadPage()
        const columnLocator = this.page.locator(selector); // Replace with actual locator 
        await this.page.waitForTimeout(1000);
        const rowCount = await columnLocator.count(); // Get the number of rows in the column
        let isFound = false;
        for (let i = 0; i < rowCount; i++) {
            const cellValue = await columnLocator.nth(i).innerText({ timeout: timeout }); // Get the text of the cell
            if (cellValue === obj) {
                console.log(chalk.green(`Found matching CellValue at row ${i}: ${cellValue}`));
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
                    console.log(chalk.red(errorMessage))
                }
            }
        }
        if (!isFound) {
            throw new Error(`Object '${obj}' not found in the table.`);
        }
    }

    // Get index for any cell using Locator and Object like if you need to select Action button or continue a batch based on the batch id or  UFN 123 
    // then provide locator and obj = 123 you will get index of the row use that index to select the action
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
                    console.log(chalk.green(`Found matching CellValue at row ${i}: ${this.cellValue}`));
                    await this.page.waitForTimeout(1500);
                    return i;
                }
            } catch (error) {
                console.error(chalk.red(`Error while accessing cell at row ${i}: ${error.message}`));
            }
        }
        throw new Error(`Object '${obj}' not found in the table. Last checked cell value: ${this.cellValue}`);
    }

    // Get Element by Locator for next action
    async getByLocator(selector: string, index = 0, timeout = 5000) {
        await actionHelper.waitforLoadPage();
        const element = this.page.locator(selector).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        await element.waitFor({
            state: "visible", timeout: timeout
        });
        return element;
    }

    // Check any checkbox using locator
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
            console.log(chalk.green(`Checked ${await element.innerText()}`));
        }
    }

    // UnCheck any checkbox using locator
    async uncheck(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = await this.getElement(selector, index);
        if (!element) {
            console.error(chalk.red(`Element not found for selector: ${selector} at index: ${index}`));
            throw new Error(`Element not found for selector: ${selector} at index: ${index}`);
        }
        const isChecked = await element.isChecked({ timeout: timeout });
        if (isChecked) {
            await element.uncheck({ timeout: 5000 });
            console.log(chalk.green(`UnChecked ${await element.textContent()}`));
        }
    }

    // Check any checkbox using Role
    async checkByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for role: 'checkbox', selector: ${selector}`));
            throw new Error(`Element not found for role: 'checkbox', selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.setChecked(true, { timeout: timeout });
        expect(element).toBeChecked();
        console.log(chalk.green(`Checked ${await element.textContent()}`));
    }

    // Check any checkbox using Role
    async uncheckByRole(selector: string | RegExp, index: number = 0, option?, timeout = 5000) {
        const element = this.page.getByRole('checkbox', { name: selector, exact: option }).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for role: 'checkbox', selector: ${selector}`));
            throw new Error(`Element not found for role: 'checkbox', selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.setChecked(false, { timeout: timeout });
        expect(element).not.toBeChecked();
        console.log(chalk.green(`UnChecked ${await element.textContent()}`));
    }

    // UnCheck any checkbox using TestsId
    async uncheckByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for TestId: ${selector}`));
            throw new Error(`Element not found for TestId: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.setChecked(false, { timeout: timeout });
        expect(element).not.toBeChecked();
        console.log(chalk.green(`UnChecked ${await element.textContent()}`));
    }

    // Check any checkbox using TestId
    async checkByTestId(selector: string | RegExp, index: number = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for TestId: ${selector}`));
            throw new Error(`Element not found for TestId: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        await element.setChecked(true, { timeout: timeout });
        expect(element).toBeChecked();
        console.log(chalk.green(`Checked ${await element.textContent()}`));
    }

    // Check any checkbox using Locator
    async checkByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for selector: ${selector}`));
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (element.uncheck) { await element.click(); }
        expect(element).toBeChecked();
        console.log(chalk.green(`Checked element with text: ${await element.textContent()}`));
    }

    // Uncheck any checkbox using Locator
    async uncheckByLocator(selector: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        if (!(await element.count())) {
            console.error(chalk.red(`Element not found for selector: ${selector}`));
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (await element.isChecked()) {
            await element.click();
        }
        expect(element).not.toBeChecked();
        console.log(chalk.green(`Unchecked element with text: ${await element.textContent()}`));
    }

    // Type in to any textbox using Locator // some time unable to find element so use below enterTextByLocator
    async enterText(selector: string | RegExp, text: string, index: number = 0) {
        const element = await this.getElement(selector, index);
        await element.fill(text);
    }

    // Type in to any textbox using Locator
    async enterTextByLocator(selector: string, text: string, index: number = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        await element.waitFor({ state: 'visible', timeout: timeout });
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.fill(text);
    }

    //menuitem, button, cell, option, heading, link, listbox, combobox, textbox
    // Type in to any textbox using  Role
    async typeByRole(role, selector: string | RegExp, text: string, index = 0, timeout = 5000) {
        const elements = this.page.getByRole(role, { name: selector }).nth(index);
        if (!(await elements.count())) {
            throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
        }
        await elements.waitFor({
            state: "visible", timeout: timeout
        });
        await elements.fill(text, { timeout: timeout });
        await this.waitforLoadPage();
    }
    // Type in to any textbox using TestId
    async typeByTestId(locator: string | RegExp, text: string, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for TestId: ${locator}`);
        }
        await element.waitFor({ state: "visible", timeout: timeout });
        await element.fill(text, { timeout: timeout });
    }

    // Click in to using  TestId
    async clickByTestId(locator: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(locator).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for TestId: ${locator}`);
        }
        await element.waitFor({
            state: "visible", timeout: timeout
        });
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
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        return await element.textContent({ timeout: timeout });
    }
    // inputValue using locator
    async getInputValueByLocator(selector, index = 0, timeout = 5000) {
        const element = this.page.locator(selector).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.waitFor({ state: 'visible', timeout: timeout });
        return await element.inputValue({ timeout: timeout });
    }

    //Get innerText using Locator
    async getInnerTextByLocator(selector, index = 0, timeout = 5000) {
        try {
            const element = this.page.locator(selector).nth(index);
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            await element.waitFor({ state: 'visible', timeout: timeout });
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
            if (!(await element.count())) {
                throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
            }
            await element.waitFor({ state: 'visible', timeout: timeout });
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
            if (!(await element.count())) {
                throw new Error(`Element not found for role: ${role}, selector: ${selector}`);
            }
            await element.waitFor({ state: 'visible', timeout: timeout });
            return await element.inputValue({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting input value for role: ${role}, selector: ${selector}`));
            throw new Error(`Failed to get input value: ${error.message}`);
        }
    }

    //Get Text using TestId
    async getTextByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        const element = this.page.getByTestId(selector).nth(index);
        if (!(await element.count())) {
            throw new Error(`Element not found for selector: ${selector}`);
        }
        await element.waitFor({
            state: "visible", timeout: timeout
        });
        return element.textContent({ timeout: timeout });
    }

    //Get inputValue using TestId
    async getInputValueByTestId(selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByTestId(selector).nth(index);
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            await element.waitFor({
                state: "visible", timeout: timeout
            });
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
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            await element.waitFor({
                state: "visible", timeout: timeout
            });
            return await element.innerText({ timeout: timeout });
        } catch (error) {
            console.error(chalk.red(`Error while getting Inner text for selector: ${selector}`));
            throw new Error(`Failed to get Ineer text: ${error.message}`);
        }
    }

    async gettextContentByText(selector: string | RegExp, index = 0, timeout = 5000) {
        try {
            const element = this.page.getByText(selector).nth(index);
            if (!(await element.count())) {
                throw new Error(`Element not found for selector: ${selector}`);
            }
            await element.waitFor({
                state: "visible", timeout: timeout
            });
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
        console.log(chalk.green(`Switched to tab at index ${tabIndex}: ${await targetTab.title()}`));
        return targetTab;
    }

    // Close tabs based on Index. 
    // If you have two tabs opened close second one index starts from 0 so closing second tab is 1
    async closeTab(tabIndex) {
        const pages = this.page.context().pages();
        // if (tabIndex < 0 || tabIndex >= pages.length) {
        //     throw new Error(`Invalid tab index: ${tabIndex}. Available tabs: ${pages.length}`);
        // }
        const targetTab = pages[tabIndex];
        // if (!targetTab) {
        //     throw new Error(`Tab not found at index: ${tabIndex}`);
        // }
        if (pages.length > 1) {
            console.log(chalk.green(`Closing tab with title: ${await targetTab.title()}`));
            await targetTab.close();
        } else {
            console.log(chalk.green('Only one tab is open, no tabs to close.'));
        }
    }

    async closeExtraTabs() {
        const pages = this.page.context().pages();
        if (!pages || pages.length === 0) {
            console.error(chalk.red('No tabs found in the browser context.'));
            throw new Error('No tabs available to close or switch.');
        }

        if (pages.length > 1) {
            console.log(chalk.green(`Found ${pages.length} tabs. Closing extra tabs.`));
            for (let i = 1; i < pages.length; i++) {
                const extraTab = pages[i];
                try {
                    const title = await extraTab.title();
                    console.log(chalk.green(`Closing tab with title: ${title}`));
                    await extraTab.close();
                } catch (error) {
                    console.error(chalk.red(`Error closing tab at index ${i}: ${error.message}`));
                }
            }
            // Ensure the main tab is active
            try {
                await pages[0].bringToFront();
                console.log(chalk.green('Switched back to the main tab.'));
            } catch (error) {
                console.error(chalk.red(`Error bringing main tab to front: ${error.message}`));
                throw new Error('Failed to switch back to the main tab.');
            }
        } else {
            console.log(chalk.blue('Only one tab is open, no extra tabs to close.'));
        }
    }

    async getTokenUI(key: string, fileName: string, property = 'token') {
        await this.waitforLoadPage()
        //const session = await this.page.context().storageState()
        const token = await this.page.evaluate((storageKey) => {
            return sessionStorage.getItem(storageKey);
        }, key);
        await storeResponse(property, fileName, token)
        //return sessionData;
    }

    async verifyFileDownload(fileName: string) {
        const filePath = path.join('downloads', fileName);
        // Verify the file exists
        if (!fs.existsSync(filePath)) {
            throw (new Error(`File not found: ${filePath}`));

        }
        console.log(chalk.green(`File found successfully: ${filePath}`));
    }

    async downloadFile(locator: any, timeout = 25000) {
        const [download] = await Promise.all([
            this.page.waitForEvent('download', { timeout: timeout }),
            this.page.click(`#${locator}`, { timeout: timeout }),
            this.page.waitForTimeout(6000)
        ]);
        let downloadPath = 'downloads'
        // Get the suggested file name (may not always have an extension)
        let downloadedFileName = download.suggestedFilename();
        let downloadedFilePath = path.join(downloadPath, downloadedFileName);
        // // Save the file
        await download.saveAs(downloadedFilePath);
        console.log(chalk.green(`Download completed: ${downloadedFilePath}`));

        return downloadedFilePath;
    }

    async captureURL() {
        const current_url = await this.page.url();
        console.log(chalk.green(current_url));
    }

    async reloadPage() {
        await this.page.reload({ timeout: 30000 });
        await actionHelper.waitforLoadPage()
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
}

// }