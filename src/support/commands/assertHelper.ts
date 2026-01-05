import { expect, Page } from "@playwright/test";
import { actionHelper } from "./getPages";

// This class provides various assertion methods for Playwright tests.
export default class AssertPage {

    //Use waitFor({ state: 'attached' }) to wait for existence.
    //Use timeout to control how long to wait for either.

    constructor(private page: Page) { }

    /**
     * Asserts that the page has the exact title.
     * @param title - The expected title (string or RegExp).
     */
    async toHaveTitle(title: string | RegExp) {
        await expect(this.page).toHaveTitle(title);
    }

    /**
     * Verifies that the text content of an element matches the expected text.
     * @param selector - The selector or RegExp for the element.
     * @param expected_text - The expected text content.
     * @param index - The index of the element if multiple match (default: 0).
     */
    async verifyText(
        selector: string | RegExp,
        expected_text: string,
        index: number = 0,
        timeout: number = 10000
    ) {
        const element = await actionHelper.getElement(selector, index);
        const actualText = await element.textContent({ timeout });
        if (actualText?.trim() !== expected_text) {
            throw new Error(
                `Text verification failed: expected "${expected_text}", but got "${actualText?.trim()}"`
            );
        }
    }

    /**
     * Verifies that the text content of an element with a given test ID matches the expected text.
     * @param selector - The test ID or RegExp for the element.
     * @param expected_text - The expected text content.
     * @param index - The index of the element if multiple match (default: 0).
     */
    async verifyTextByTestId(
        selector: string | RegExp,
        expected_text: string,
        index: number = 0,
        timeout: number = 10000
    ) {
        const element = this.page.getByTestId(selector).nth(index);
        const actualText = await element.textContent({ timeout });
        if (actualText?.trim() !== expected_text) {
            throw new Error(
                `Text verification failed: expected "${expected_text}", but got "${actualText?.trim()}"`
            );
        }
    }

    /**
     * Asserts that the page title contains the specified string.
     * @param title - The string to check for in the page title.
     */
    async toContainTitle(title: string) {
        const pageTitle = await this.page.title();
        expect(pageTitle).toContain(title);
    }

    /**
     * Asserts that the current URL matches the expected URL.
     * @param url - The expected URL (string or RegExp).
     */
    async toHaveURL(url: string | RegExp) {
        await expect(this.page).toHaveURL(url);
    }

    /**
     * Retrieves the current URL of the page.
     * @returns The current page URL as a string.
     */
    async getUrl() {
        return this.page.url();
    }

    /**
     * Asserts that the current URL contains the specified string or RegExp.
     * @param url - The string or RegExp to check for in the URL.
     */
    async toContainURL(url: string | RegExp) {
        expect(this.page.url()).toContain(url);
    }

    /**
     * Checks if the current URL contains the specified string.
     * @param url - The string to check for in the URL.
     * @returns True if the URL contains the string, false otherwise.
     */
    async getContainURL(url: string) {
        return this.page.url().includes(url);
    }

    /**
     * Checks if an element contains the specified text using its role and accessible name.
     * @param role - The ARIA role of the element.
     * @param textbox_name - The accessible name (label/text) of the element.
     * @param text - The text expected to be contained in the element.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element contains the text, false otherwise.
     */
    async containsTextByRole(
        role,
        textbox_name: string | RegExp,
        text: string,
        index: number = 0,
        timeout: number = 10000
    ) {
        const element = this.page.getByRole(role, { name: textbox_name }).nth(index);
        await expect(element).toContainText(text, { timeout });
    }

    /**
     * Asserts that an element with a given locator contains the specified text.
     * @param selector - The selector for the element.
     * @param textbox_name - The accessible name (label/text) of the element.
     * @param index - The index if multiple elements match (default: 0).
     */
    async toContainByLocator(
        selector: string,
        textbox_name: string,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.locator(selector).nth(index);
        await expect(element).toContainText(textbox_name, { timeout });
    }

    /**
     * Verifies that the column headers in a data table match the expected values.
     * @param data_table - The Cucumber data table containing expected headers.
     */
    async verifyColumnNames(data_table) {
        await actionHelper.waitforLoadPage();
        const data = data_table.hashes();
        for (let i = 0; i < data.length; i++) {
            const column = await actionHelper.getTextByRole(
                "columnheader",
                `${data[i]["Header"]}`
            );
            expect(column).toBe(data[i]["Header"]);
            console.log("[AUT]", `${column} Header is Available`);
        }
        //data-field example
        // | colorHexCode  |
        // | colorCode     |
        // | chipNumber    |
        // | formulaName   |
        // | Color Name    |
        // | formulaNumber |
        // | manufacturers |
        // | Published By  |
        // | creationDate  |
        // | product       |
    }

    /**
     * Checks if an element is visible using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 30000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisible(
        locator: string,
        index: number = 0,
        timeout: number = 30000
    ): Promise<boolean> {
        const element = this.page.locator(locator).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Checks if an element is enabled using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is enabled, false otherwise.
     */
    async isEnabled(
        locator: string,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.locator(locator).nth(index);
        return await element.isEnabled({ timeout });
    }

    /**
     * Checks if an element is visible using its text content.
     * @param text - The text or RegExp to match.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisibleByText(
        text: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByText(text).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Checks if an element is visible using its placeholder text.
     * @param placeholder - The placeholder text or RegExp.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisibleByPlaceholder(
        placeholder: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByPlaceholder(placeholder).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Checks if an element is enabled using its role and accessible name.
     * @param role - The ARIA role of the element (e.g., 'button').
     * @param name - The accessible name (label/text) of the element.
     * @param index - The index if there are multiple matching elements (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if enabled, false otherwise.
     */
    async isEnabledByRole(
        role,
        name: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByRole(role, { name }).nth(index);
        return await element.isEnabled({ timeout });
    }

    /**
     * Checks if an element is disabled using its role and accessible name.
     * @param role - The ARIA role of the element.
     * @param name - The accessible name (label/text) of the element.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is disabled, false otherwise.
     */
    async isDisabledByRole(
        role,
        name: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByRole(role, { name }).nth(index);
        return await element.isDisabled({ timeout });
    }

    /**
     * Checks if an element is visible using its role and accessible name.
     * @param role - The ARIA role of the element.
     * @param name - The accessible name (label/text) of the element.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisibleByRole(
        role,
        name: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByRole(role, { name }).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Checks if an element is visible using its label text.
     * @param label - The label text or RegExp.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisibleByLabel(
        label: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByLabel(label).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Checks if an element is visible using its test ID.
     * @param test_id - The test ID or RegExp.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * @returns True if the element is visible, false otherwise.
     */
    async isVisibleByTestId(
        test_id: string | RegExp,
        index: number = 0,
        timeout: number = 10000
    ): Promise<boolean> {
        const element = this.page.getByTestId(test_id).nth(index);
        return await element.isVisible({ timeout });
    }

    /**
     * Asserts that an element is visible using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not visible.
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeVisible(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeVisible({ timeout });
    }

    /**
     * Asserts that an element is visible using its text content.
     * @param locator - The text content or RegExp.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element (default: 10000).
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeVisibleByText(
        locator: string | RegExp,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByText(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeVisible({ timeout });
    }

    /**
     * Asserts that an element with a given test ID is visible.
     * @param locator - The test ID for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not visible.
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeVisibleByTestId(locator: string, index = 0, timeout = 10000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeVisible({ timeout });
    }

    /**
     * Asserts that an element with a given role and name is visible.
     * @param role - The ARIA role of the element (e.g., 'button', 'textbox', etc.).
     * @param locator - The accessible name (label/text) of the element. Can be a string or RegExp.
     * @param index - The index if multiple elements match (default: 0).
     * @param timeout - Timeout in ms to wait for the element to appear (default: 10000).
     * @throws Error if the element is not visible within the timeout.
     * Example usage:
     *   await assertPage.toBeVisibleByRole('button', 'Submit');
     */
    async toBeVisibleByRole(
        role,
        locator: string | RegExp,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeVisible({ timeout });
    }

    /**
     * Asserts that an element with a given role and name is not visible.
     * @param role - The ARIA role of the element.
     * @param locator - The accessible name (label/text) of the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is visible.
     */
    async notToBeVisibleByRole(
        role,
        locator: string | RegExp,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await expect(element).not.toBeVisible({ timeout });
    }

    /**
     * Asserts that an element is not visible using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is visible.
     */
    async notToBeVisible(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await expect(element).not.toBeVisible({ timeout });
    }

    /**
     * Asserts that an element with a given test ID is not visible.
     * @param locator - The test ID for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is visible.
     */
    async notToBeVisibleByTestId(locator: string, index = 0, timeout = 10000) {
        const element = this.page.getByTestId(locator).nth(index);
        await expect(element).not.toBeVisible({ timeout });
    }

    /**
     * Asserts that an element is disabled using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not disabled.
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeDisabled(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeDisabled({ timeout });
    }

    async toBeEnabled(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeEnabled({ timeout });
    }

    /**
     * Asserts that an element with a given test ID is disabled.
     * @param locator - The test ID for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not disabled.
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeDisabledByTestId(locator: string, index = 0, timeout = 10000) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeDisabled({ timeout });
    }

    /**
     * Asserts that an element with a given role and name is disabled.
     * @param role - The ARIA role of the element.
     * @param locator - The accessible name (label/text) of the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not disabled.
     * Note: waitFor({ state: 'attached', timeout }) throws if the element does not exist or is not attached.
     */
    async toBeDisabledByRole(
        role,
        locator: string | RegExp,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toBeDisabled({ timeout });
    }

    /**
     * Asserts that an element is checked using a locator.
     * @param locator - The selector for the element.
     * @param index - The index if multiple elements match (default: 0).
     * @throws Error if the element is not checked.
     */
    async toBeChecked(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        const isChecked = await element.isChecked({ timeout });
        if (!isChecked) {
            throw new Error(`Element with locator "${locator}" is not checked.`);
        }
    }

    /**
     * Asserts that an element has the expected text using a locator.
     * @param locator - The selector for the element.
     * @param exp_text - The expected text content.
     * @param index - The index if multiple elements match (default: 0).
     */
    async toHaveText(
        locator: string,
        exp_text: string,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.locator(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toHaveText(exp_text);
        console.log("[AUT]", await element.textContent({ timeout }));
    }

    /**
     * Asserts that an element with a given test ID has the expected text.
     * @param locator - The test ID for the element.
     * @param exp_text - The expected text content.
     * @param index - The index if multiple elements match (default: 0).
     */
    async toHaveTextByTestId(
        locator: string,
        exp_text: string,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByTestId(locator).nth(index);
        await element.waitFor({ state: "attached", timeout }); //Optional step for waiting for the element to be present in the DOM
        await expect(element).toHaveText(exp_text);
        console.log("[AUT]", await element.textContent({ timeout }));
    }

    /**
     * Asserts that an element with a given role and name has the expected text.
     * @param role - The ARIA role of the element.
     * @param locator - The accessible name (label/text) of the element.
     * @param exp_text - The expected text content.
     * @param index - The index if multiple elements match (default: 0).
     * @returns The inner text of the element.
     */
    async toHaveTextByRole(
        role,
        locator: string | RegExp,
        exp_text: string,
        index = 0,
        timeout = 10000
    ) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await element.waitFor({ state: "attached", timeout });  //Optional step for waiting for the element to be present in the DOM
        await expect(element).toHaveText(exp_text, { timeout });
        return await element.innerText();
    }

    /**
     * Logs the heading of an alert dialog or any page heading.
     * @param role - The ARIA role of the heading (default: 'heading').
     * @param locator - The accessible name (label/text) of the heading.
     * @param exp_text - The expected text content of the heading.
     */
    async alertDialogHeading(
        role = "heading",
        locator: string | RegExp,
        exp_text: string
    ) {
        const text = await this.toHaveTextByRole(role, locator, exp_text);
        console.log("[AUT]", `Page Heading: ${text}`);
    }
}
