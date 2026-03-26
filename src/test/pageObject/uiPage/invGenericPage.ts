import { Locator, Page } from "@playwright/test";

export default class InvGenericPage {
    
    readonly expandSideNav = this.page.locator('button[aria-label="open"]')
    readonly closeSideNav = this.page.locator('button:has(span:text-is("close"))');
    readonly dialogBox = this.page.getByRole('dialog');

    constructor(private page: Page) {
    }

    buttonWithText(button_text: string) {
        return this.page.locator(`button:has-text("${button_text}")`);
    }
    
    async clickOnMainMenu(main_menu: string) {
        try{
        await this.page.waitForLoadState('load');
        await (this.page.locator('a', {has: this.page.locator(`span[aria-label="${main_menu}"]`)})).click();
        await this.page.waitForLoadState('load');}
        catch(error) {
            console.error(`Nested main menu "${main_menu}":`, error);
            await this.expandSideNav.click();
            await this.page.locator(`button:has(*:text-is("${main_menu}"))`).click();            
        }
    }

    async clickOnSubMenu(sub_menu: string) {
        await this.page.waitForLoadState('load');
        await this.page.locator('a', {has: this.page.locator(`span:text-is("${sub_menu}")`)}).click();
        await this.page.waitForLoadState('load');
    }

    async clickOnButtonWithText(button_text: string) {
        await this.buttonWithText(button_text).click();
        await this.page.waitForLoadState('load');
    }

    async fillInputInTextBox(element:Locator ,input: string) {
        await element.clear();
        await element.fill(input);
        await element.press('Enter');
    }

    async breadcrumbWithTextVisibility(menu_text: string) {
        await this.page.waitForLoadState('networkidle');
        await this.page.locator('li').filter({ hasText: menu_text }).waitFor();
    }  
}