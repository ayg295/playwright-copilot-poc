/** AssertHelper - Unified assertion utilities for Playwright UI and API testing with comprehensive validation methods. */
import { APIResponse, expect, Page, FrameLocator, Locator } from "@playwright/test";
import { DataTable } from "playwright-bdd";

export default class AssertHelper {
    context: any;

    constructor(private page: Page, private app?: FrameLocator) {
    }

    /** Asserts API response has expected status code. */
    async toHaveStatus(response: APIResponse, status: number) {
        expect(response.status()).toBe(status);
    }

    /** Asserts API response JSON body contains specific property. */
    async toHaveProperty(response: APIResponse, property: string) {
        const json = await response.json();
        expect(json).toHaveProperty(property);
    }

    /** Asserts API response JSON body matches expected object structure using partial deep comparison. */
    async toMatchObject(response: APIResponse, expected: Record<string, unknown>) {
        const json = await response.json();
        expect(json as Record<string, unknown>).toMatchObject(expected);
    }

    /** Asserts API response JSON body is array with specific length. */
    async toHaveArrayLength(response: APIResponse, length: number) {
        const json = await response.json();
        expect(Array.isArray(json)).toBe(true);
        expect(json.length).toBe(length);
    }

    /** Asserts API response JSON body contains specific value. */
    async toContainValue(response: APIResponse, value: any) {
        const json = await response.json();
        expect(Object.values(json)).toContain(value);
    }

    /** Asserts API response text body contains specific text. */
    async toContainTextAPI(response: APIResponse, text: string) {
        const body = await response.text();
        expect(body).toContain(text);
    }

    /** Asserts page has exact title matching string or RegExp. */
    async toHaveTitle(title: string | RegExp) {
        await expect(this.page).toHaveTitle(title);
    }

    /** Verifies element text content matches expected text. */
    async verifyText(
        selector: Locator,
        expectedText: string,
        index: number = 0,
        timeout: number = 20000
    ) {
        const element = selector.nth(index);
        const actualText = await element.textContent({ timeout });
        if (actualText?.trim() !== expectedText) {
            throw new Error(
                `Text verification failed: expected "${expectedText}", but got "${actualText?.trim()}"`
            );
        }
    }

    /** Asserts page title contains specified string. */
    async toContainTitle(title: string) {
        const pageTitle = await this.page.title();
        expect(pageTitle).toContain(title);
    }

    /** Asserts current URL matches expected string or RegExp. */
    async toHaveURL(url: string | RegExp) {
        await expect(this.page).toHaveURL(url);
    }

    /** Returns current page URL. */
    async getUrl() {
        return this.page.url();
    }

    /** Asserts current URL contains specified string or RegExp. */
    async toContainURL(url: string | RegExp) {
        expect(this.page.url()).toContain(url);
    }

    /** Returns true if current URL contains specified string. */
    async getContainURL(url: string) {
        return this.page.url().includes(url);
    }

    /** Asserts element contains specified text using locator. */
    async containsText(
        selector: Locator,
        textboxName: string,
        index = 0,
        timeout = 20000
    ) {
        const element = selector.nth(index);
        await expect(element).toContainText(textboxName, { timeout });
    }

    /** Verifies table column headers match expected values from DataTable. */
    async verifyColumnNames(dataTable: DataTable) {
        const data = dataTable.hashes();
        for (let i = 0; i < data.length; i++) {
            const column = await this.page.getByRole("columnheader", { name: `${data[i]["Header"]}` }).textContent();
            expect(column).toBe(data[i]["Header"]);
            console.log("[AUT]", `${column} Header is Available`);
        }
    }

    /** Returns true if element is visible. */
    async isVisible(
        locator: Locator,
        index: number = 0,
        timeout: number = 30000
    ): Promise<boolean> {
        const element = locator.nth(index);
        return await element.isVisible({ timeout });
    }

    /** Returns true if element is enabled. */
    async isEnabled(
        locator: Locator,
        index: number = 0,
        timeout: number = 20000
    ): Promise<boolean> {
        const element = locator.nth(index);
        return await element.isEnabled({ timeout });
    }

    /** Asserts element is enabled. */
    async toBeEnabled(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeEnabled({ timeout });
    }

    /** Returns true if element is disabled. */
    async isDisabled(
        locator: Locator,
        index: number = 0,
        timeout: number = 20000
    ): Promise<boolean> {
        const element = locator.nth(index);
        return await element.isDisabled({ timeout });
    }

    /** Asserts element is visible. */
    async toBeVisible(locator: Locator, index = 0, timeout = 30000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeVisible({ timeout });
    }

    /** Asserts element is not visible. */
    async notToBeVisible(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await expect(element).not.toBeVisible({ timeout });
    }

    /** Asserts element is disabled. */
    async toBeDisabled(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeDisabled({ timeout });
    }

    /** Asserts element is checked. */
    async toBeChecked(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        const isChecked = await element.isChecked({ timeout });
        if (!isChecked) {
            throw new Error(`Element with locator "${locator}" is not checked.`);
        }
    }

    /** Asserts element has expected text content. */
    async toHaveText(
        locator: Locator,
        expText: string,
        index = 0,
        timeout = 20000
    ) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toHaveText(expText);
        console.log("[AUT]", await element.textContent({ timeout }));
    }

}