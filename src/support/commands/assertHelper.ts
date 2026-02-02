/** 
 * AssertHelper - Streamlined assertion utilities for Playwright testing.
 * 
 * NOTE: For simple assertions, prefer using Playwright's native expect() directly:
 *   - await expect(locator).toBeVisible()
 *   - await expect(page).toHaveURL()
 *   - await expect(page).toHaveTitle()
 * 
 * This helper provides value-added methods for:
 *   - Index-based element selection (.nth())
 *   - Pre-wait for DOM attachment
 *   - DataTable verification
 *   - Logging/debugging
 */
import { APIResponse, expect, Page, FrameLocator, Locator } from "@playwright/test";
import { DataTable } from "playwright-bdd";

export default class AssertHelper {
    constructor(private page: Page, private app?: FrameLocator) { }

    // ============================================
    // UI ELEMENT ASSERTIONS
    // ============================================

    /** Asserts element is visible (waits for DOM attachment first). */
    async toBeVisible(locator: Locator, index = 0, timeout = 30000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout });
        await expect(element).toBeVisible({ timeout });
    }

    /** Asserts element is not visible. */
    async notToBeVisible(locator: Locator, index = 0, timeout = 20000) {
        await expect(locator.nth(index)).not.toBeVisible({ timeout });
    }

    /** Returns true if element is visible (boolean check, no assertion). */
    async isVisible(locator: Locator, index = 0, timeout = 30000): Promise<boolean> {
        return await locator.nth(index).isVisible({ timeout });
    }

    /** Asserts element is enabled (waits for DOM attachment first). */
    async toBeEnabled(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout });
        await expect(element).toBeEnabled({ timeout });
    }

    /** Asserts element is disabled (waits for DOM attachment first). */
    async toBeDisabled(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout });
        await expect(element).toBeDisabled({ timeout });
    }

    /** Returns true if element is enabled (boolean check). */
    async isEnabled(locator: Locator, index = 0, timeout = 20000): Promise<boolean> {
        return await locator.nth(index).isEnabled({ timeout });
    }

    /** Returns true if element is disabled (boolean check). */
    async isDisabled(locator: Locator, index = 0, timeout = 20000): Promise<boolean> {
        return await locator.nth(index).isDisabled({ timeout });
    }

    /** Asserts element is checked. */
    async toBeChecked(locator: Locator, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout });
        await expect(element).toBeChecked({ timeout });
    }

    // ============================================
    // TEXT ASSERTIONS
    // ============================================

    /** Asserts element has exact text content (with logging). */
    async toHaveText(locator: Locator, expText: string, index = 0, timeout = 20000) {
        const element = locator.nth(index);
        await element.waitFor({ state: "attached", timeout });
        await expect(element).toHaveText(expText);
        console.log("[AUT]", await element.textContent({ timeout }));
    }

    /** Asserts element contains specified text. */
    async containsText(locator: Locator, text: string, index = 0, timeout = 20000) {
        await expect(locator.nth(index)).toContainText(text, { timeout });
    }


    // ============================================
    // PAGE ASSERTIONS
    // ============================================

    /** Asserts page has exact title. */
    async toHaveTitle(title: string | RegExp) {
        await expect(this.page).toHaveTitle(title);
    }

    /** Asserts page title contains specified string. */
    async toContainTitle(title: string) {
        expect(await this.page.title()).toContain(title);
    }

    /** Asserts current URL matches expected string or RegExp. */
    async toHaveURL(url: string | RegExp) {
        await expect(this.page).toHaveURL(url);
    }

    /** Asserts current URL contains string. */
    async toContainURL(url: string | RegExp) {
        expect(this.page.url()).toContain(url);
    }

    /** Returns true if URL contains string. */
    async isContainURL(url: string): Promise<boolean> {
        return this.page.url().includes(url);
    }

    /** Returns current page URL. */
    async getUrl(): Promise<string> {
        return this.page.url();
    }

    // ============================================
    // DATA TABLE ASSERTIONS
    // ============================================

    /** Verifies table column headers match expected values from DataTable (uses page.getByRole). */
    async verifyColumnHeadersByRole(dataTable: DataTable) {
        for (const row of dataTable.hashes()) {
            const column = await this.page.getByRole("columnheader", { name: row["Header"], exact: true }).textContent();
            expect(column).toBe(row["Header"]);
            console.log("[AUT]", `${column} Header is Available`);
        }
    }

    /** Verifies column headers match expected values from DataTable using a locator. */
    async verifyColumnHeaders(locator: Locator, dataTable: DataTable) {
        const headers = dataTable.hashes();
        for (let i = 0; i < headers.length; i++) {
            const column = await locator.nth(i).textContent();
            expect(column?.trim()).toBe(headers[i]["Header"]);
            console.log("[AUT]", `${column?.trim()} Header is Available`);
        }
    }

    /** Verifies row headers match expected values from DataTable using a locator. */
    async verifyRowHeaders(locator: Locator, dataTable: DataTable){
        const expected = dataTable.raw().flat().map(s => s.trim()).filter(Boolean);
        await expect(locator.first()).toBeVisible();
        const actual = (await locator.allTextContents()).map(s => s.trim()).filter(Boolean);
        for (const exp of expected) {
            expect(actual, `Missing row header: ${exp}\nActual: ${actual.join(", ")}`).toContain(exp); 
        }
    }

    // ============================================
    // API ASSERTIONS
    // ============================================

    /** Asserts API response has expected status code. */
    async toHaveStatus(response: APIResponse, status: number) {
        expect(response.status()).toBe(status);
    }

    /** Asserts API response JSON contains property. */
    async toHaveProperty(response: APIResponse, property: string) {
        expect(await response.json()).toHaveProperty(property);
    }

    /** Asserts API response JSON matches expected object. */
    async toMatchObject(response: APIResponse, expected: Record<string, unknown>) {
        expect(await response.json() as Record<string, unknown>).toMatchObject(expected);
    }

    /** Asserts API response is array with specific length. */
    async toHaveArrayLength(response: APIResponse, length: number) {
        const json = await response.json();
        expect(Array.isArray(json)).toBe(true);
        expect(json.length).toBe(length);
    }

    /** Asserts API response JSON contains specific value. */
    async toContainValue(response: APIResponse, value: unknown) {
        expect(Object.values(await response.json())).toContain(value);
    }

    /** Asserts API response text body contains specific text. */
    async toContainTextAPI(response: APIResponse, text: string) {
        expect(await response.text()).toContain(text);
    }
}