import { Page } from "@playwright/test";

export default class SharedPage {

    constructor(private readonly page: Page) { }
    readonly expandSideNav = this.page.locator('button[aria-label="open"]');
    readonly closeSideNav = this.page.getByRole('button', { name: /close/i });
    readonly billingRepairsAccordion = this.page.getByRole('button', { name: /billing & repairs/i });
    readonly painterToolsAccordion = this.page.getByRole('button', { name: /painter tools/i });
    readonly orgCatalogAccordion = this.page.getByRole('button', { name: /org catalog/i });

    /**
     * Expands the sidebar, opens the correct parent accordion if collapsed,
     * clicks the sub menu link, then closes the sidebar.
     */
    async selectSubMenuFromLeftNav(mainMenu: string, subMenu: string): Promise<void> {
        const previousUrl = this.page.url();
        await this.expandSideNav.click();
        await this.page.getByRole('button',{ name: new RegExp(`^${mainMenu}$`, 'i') }).click();
        await this.page.getByRole('link',{ name: new RegExp(`^${subMenu}$`, 'i') }).click();
        await this.page.waitForURL(url => url.href !== previousUrl);
        if (await this.closeSideNav.isVisible()) {
            await this.closeSideNav.click();
        }
    }
}