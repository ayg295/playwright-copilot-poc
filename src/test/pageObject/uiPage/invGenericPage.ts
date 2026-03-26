import { Locator, Page } from "@playwright/test";

export default class InvGenericPage {
    
    readonly expandSideNav = this.page.locator('button[aria-label="open"]')
    readonly closeSideNav = this.page.locator('button:has(span:text-is("close"))');
    readonly dialogBox = this.page.getByRole('dialog');

    constructor(private page: Page) {
    }

    buttonWithText(buttonText: string) {
        return this.page.locator(`button:has-text("${buttonText}")`);
    }
    
    async clickOnMainMenu(mainMenu: string) {
        try{
        await this.page.waitForLoadState('load');
        await (this.page.locator('a', {has: this.page.locator(`span[aria-label="${mainMenu}"]`)})).click();
        await this.page.waitForLoadState('load');}
        catch(error) {
            console.error(`Nested main menu "${mainMenu}":`, error);
            await this.expandSideNav.click();
            await this.page.locator(`button:has(*:text-is("${mainMenu}"))`).click();            
        }
    }

    async clickOnSubMenu(subMenu: string) {
        await this.page.waitForLoadState('load');
        await this.page.locator('a', {has: this.page.locator(`span:text-is("${subMenu}")`)}).click();
        await this.page.waitForLoadState('load');
    }

    async clickOnButtonWithText(buttonText: string) {
        await this.buttonWithText(buttonText).click();
        await this.page.waitForLoadState('load');
    }

    async fillInputInTextBox(element:Locator ,input: string) {
        await element.clear();
        await element.fill(input);
        await element.press('Enter');
    }

    async breadcrumbWithTextVisibility(menuText: string) {
        await this.page.waitForLoadState('networkidle');
        await this.page.locator('li').filter({ hasText: menuText }).waitFor();
    }  
}