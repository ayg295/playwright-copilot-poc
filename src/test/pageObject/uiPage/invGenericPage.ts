import { Locator, Page } from "@playwright/test";

export default class InvGenericPage {
        
    readonly drawer = this.page.getByRole('dialog');
    readonly filter = this.page.getByRole('button', { name: /filter/i });
    readonly moreActionsButton = this.page.locator('#long-button');
    readonly selectedDropdown = this.page.getByRole('combobox').filter({ hasText: 'Selected' });

    constructor(private readonly page: Page) {
    }

    async fillInputInTextBox(element: Locator, input: string) {
        await element.waitFor();
        await element.clear();
        await element.fill(input);
        await element.press('Enter');
    }

    async breadcrumbWithTextVisibility(menuText: string) {
        await this.page.waitForLoadState('load');
        await this.page.locator('li').filter({ hasText: menuText }).waitFor();
    }  

    async selectFilterOption(option : string){
        await this.page.locator('li').filter({ hasText: option }).click();
    }

    async scrollToBottomOfPage(){
        await this.page.keyboard.press('End');
    }

    async scrollToBottomOfDrawer(){
        await this.drawer.press('End');
    }

    bulkActionsVisibility (option: string) {
        const actionsBar = this.page.locator('div.MuiPaper-root',{ has: this.page.getByRole('separator').first()});
        if(option.includes("dropdown")){
            return this.selectedDropdown
        }
        else{
            return actionsBar.locator(`:text-is("${option}")`);
        }
    }

}