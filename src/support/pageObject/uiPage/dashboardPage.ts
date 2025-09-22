import { Page, expect } from "@playwright/test";
import { actionHelper, loginPage } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";

export default class DashboardPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //button
    usermenu_button: 'div.gcp-user-menu--chevron[aria-label="Open User Menu"]',
    logout_menu_item: 'li.MuiMenuItem-root:has(.filled-icon:has-text("logout"))',
    nextPageButton: '[aria-label="Go to next page"]',
    cardViewToggleButton: '[value="cards"]',
    tableViewToggleButton: '[value="table"]',
    newJobButton: 'text="NEW JOB"',
    closedJobsButton: 'text="Closed Jobs"',
    viewDetailsButton: 'text="View Details"',
    //text
    painterHubText: 'text="Painter Hub"',
    painterHubParagraph: 'p.MuiTypography-root.MuiTypography-body1.mui-1hw2ll9',
    collisionCoreLogo: '[alt="My Collision Core Logo"]',
    loggedInUsernameText: 'span.gcp-user-menu--name',
    loggedInUserInitialsText: 'div.gcp-user-menu--avatar',
    workOrderHeader: '[class*="WorkOrderTabs_tabLabel"]',
    workOrderListTableView: '[class*="MuiTable-root"] tbody tr',
    workOrderListCardView: '[class*="work-order-table_cardLayout"]',
    addNewJobText: 'text="Add a New Job"',
    noOpenJobsToDisplay_message: 'td.MuiTableCell-body',
    //sidebar
    dashboardSidebarItem: 'span.gcp-sidebar-item[aria-label="Dashboard"]'
  }

  async clickLogoutButton() {
    if (!(await loginPage.isLoginSuccessful())) {
      throw new Error("User is not logged in.");
    }
    await actionHelper.clickByLocator(this.Elements.usermenu_button);
    await actionHelper.customWait(1);
    await this.page.waitForSelector(this.Elements.logout_menu_item, { timeout: 30000 });
    await actionHelper.clickByLocator(this.Elements.logout_menu_item);
    await actionHelper.customWait(5);
    //To-Do//await this.page.waitForURL(/https:\/\/pcg-automotive-paintershub-jx-staging\.np-collisioncore\.shwaks\.com\//, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async assertPainterHubApplicationName(applicationName) {
    await assertHelper.verifyText(this.Elements.painterHubParagraph, applicationName);
  }

  async getElements() {
    return this.Elements;
  }

  async isCollisionCoreLogoVisible() {
    return await assertHelper.isVisible(this.Elements.collisionCoreLogo);
  }

  async loggedInUserInitials() {
    const userName = await actionHelper.getTextByLocator(this.Elements.loggedInUsernameText);
    const expectedInitials = userName.split(' ').map(name => name[0]).join('').toUpperCase();
    const displayedInitials = await actionHelper.getTextByLocator(this.Elements.loggedInUserInitialsText);
    if (displayedInitials.trim() !== expectedInitials) {
      throw new Error(`Expected initials "${expectedInitials}", but found "${displayedInitials.trim()}"`);
    }
  }

  async validateJobHeaderTabsCountAndText() {
    const expectedHeaders = ['My Jobs', 'Unassigned Jobs', 'Closed Jobs'];
    const headerElements = this.Elements.workOrderHeader;
    const actualCount = await this.page.locator(headerElements).count();

    if (actualCount !== expectedHeaders.length) {
        throw new Error(`Expected headers "${expectedHeaders.length}", but found "${actualCount}"`);
    }

    for (let i = 0; i < actualCount; i++) {
      let headerText = await actionHelper.getTextByLocator(headerElements, i)
      let headerOnly = headerText;
      const parentIndex = headerText.indexOf(' (');
      if (parentIndex !== -1) {
        headerOnly = headerText.substring(0, parentIndex);
      }
      headerOnly = headerOnly.trim();

      if (headerOnly !== expectedHeaders[i]) {
        throw new Error(`Expected header "${expectedHeaders[i]}", but found "${headerOnly}"`);
      }
    }
  }

  async validateNumberOfWorkOrderForTableAndCardView(expected_work_order_count: number, work_order_view: string) {
    await actionHelper.waitforLoadPage();
    if (work_order_view === 'table') {
      const workOrderCount = await this.page.locator(this.Elements.workOrderListTableView).count();
      if (workOrderCount !== expected_work_order_count) {
        throw new Error(`Expected work order "${expected_work_order_count}" , but found "${workOrderCount}"`);
      }
    }
    if (work_order_view === 'card') {
      const workOrderCount = await this.page.locator(this.Elements.workOrderListCardView).count();
      if (workOrderCount !== expected_work_order_count) {
        throw new Error(`Expected work order "${expected_work_order_count}" , but found "${workOrderCount}"`);
      }
    }
  }

  async clickOnNextPageButton() {
    await actionHelper.clickByLocator(this.Elements.nextPageButton);
  }

  async clickOnCardViewToggleButton() {
    await actionHelper.clickByLocator(this.Elements.cardViewToggleButton);
  }

  async clickOnTableViewToggleButton(){
    await actionHelper.clickByLocator(this.Elements.tableViewToggleButton);
  }

  async assertNoOpenJobsMessage(expectedMessage:string){
    const actualMessage = await this.page.locator(this.Elements.noOpenJobsToDisplay_message).textContent();
    if (actualMessage.trim() !== expectedMessage) {
      throw new Error(`Expected message "${expectedMessage}", but found "${actualMessage.trim()}"`);
    }
  }
}
