import { Locator, Page } from "@playwright/test";

export default class InvGenericPage {

    readonly dialogBox = this.page.getByRole('dialog');

    constructor(private page: Page) {
    }

    buttonWithText(buttonText: string) {
        return this.page.locator(`button:has-text("${buttonText}")`);
    }

    async clickOnButtonWithText(buttonText: string) {
        await this.buttonWithText(buttonText).click();
        await this.page.waitForLoadState('load');
    }

    async fillInputInTextBox(element: Locator, input: string) {
        await element.clear();
        await element.fill(input);
        await element.press('Enter');
    }

    async breadcrumbWithTextVisibility(menuText: string) {
        await this.page.waitForLoadState('networkidle');
        await this.page.locator('li').filter({ hasText: menuText }).waitFor();
    }
}