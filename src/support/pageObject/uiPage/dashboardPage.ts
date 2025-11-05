import { Page, expect } from "@playwright/test";
import { actionHelper, loginPage } from "../../commands/getPages";
import { assertHelper } from "../../commands/getPages";
import chalk from "chalk";

export default class DashboardPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //button
    userMenuButton: 'div.gcp-user-menu--chevron[aria-label="Open User Menu"]',
    logoutMenuItem: 'li.MuiMenuItem-root:has(.filled-icon:has-text("logout"))',
    nextPageButton: '[aria-label="Go to next page"]',
    cardViewToggleButton: '[value="cards"]',
    tableViewToggleButton: '[value="table"]',
    newJobButton: 'text="NEW JOB"',
    closedJobsButton: '[class*="WorkOrderTabs_tabLabel"]:has-text("Closed Jobs")',
    viewDetailsButton: 'text="View Details"',
    myJobsButton: '[class*="WorkOrderTabs_tabLabel"]:has-text("My Jobs")',
    unassignedJobsButton: '[class*="WorkOrderTabs_tabLabel"]:has-text("Unassigned Jobs")',
    startButton: 'text="START"',
    editWorkOrderCardViewButton: 'div[class*="work-order-table_cardActions"] div',
    //text
    painterHubText: 'text="Painter Hub"',
    painterHubParagraph: 'p.MuiTypography-root.MuiTypography-body1.mui-1hw2ll9',
    collisionCoreLogo: '[alt="My Collision Core Logo"]',
    loggedInUsernameText: 'span.gcp-user-menu--name',
    loggedInUserInitialsText: 'div.gcp-user-menu--avatar',
    workOrderHeader: '[class*="WorkOrderTabs_tabLabel"]',
    workOrderListTableView: '[class*="MuiTable-root"] tbody tr',
    workOrderListCardView: '[class*="work-order-table_cardLayout"]',
    noOpenJobsToDisplay_message: 'td.MuiTableCell-body',
    workOrderTableHeader: 'table thead tr th',
    addNewJobText: 'text="Add a New Job"',
    colorCodeText: '[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(2)',
    roNumberText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(3)',
    makeText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(4)',
    modelText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(5)',
    yearText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(6)',
    paintHrsText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(7)',
    deliveryDateText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(8)',
    cardViewField: 'p[class*="work-order-table_cardHeader"]',
    defaultWorkOrderCountField: '[aria-haspopup="listbox"]',
    formulaSearchResultText: 'h1[class*="page-title_header"]',
    repairOrderText: 'text="Repair Order:"',
    roNumberColumnSelector: '[class*="MuiTableBody-root"] tr td:nth-child(3)',
    //sidebar
    dashboardSidebarItem: 'span.gcp-sidebar-item[aria-label="Dashboard"]',
    //mobile responsiveness
    dashboardMenuItemTitle: (value: string) => `span.gcp-sidebar-item--title:has-text("${value}")`,
    moreButton: 'span.gcp-sidebar-item--title:has-text("More")',
  }

  async clickLogoutButton() {
    if (!(await loginPage.isLoginSuccessful())) {
      throw new Error("User is not logged in.");
    }
    await actionHelper.clickByLocator(this.Elements.userMenuButton);
    await actionHelper.customWait(1);
    await this.page.waitForSelector(this.Elements.logoutMenuItem, { timeout: 30000 });
    await actionHelper.clickByLocator(this.Elements.logoutMenuItem);
    await actionHelper.customWait(5);
    //To-Do//await this.page.waitForURL(/https:\/\/pcg-automotive-paintershub-jx-staging\.np-collisioncore\.shwaks\.com\//, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async assertPainterHubApplicationName(application_name) {
    await assertHelper.verifyText(this.Elements.painterHubParagraph, application_name);
  }

  async getElements() {
    return this.Elements;
  }

  async isCollisionCoreLogoVisible() {
    return await assertHelper.isVisible(this.Elements.collisionCoreLogo);
  }

  async validateLoggedInUserDetails(expectedFullName: string) {
    const displayedFullName = (await actionHelper.getTextByLocator(this.Elements.loggedInUsernameText)).trim();
    if (displayedFullName !== expectedFullName.trim()) {
      throw new Error(`Expected full name "${expectedFullName}", but found "${displayedFullName}"`);
    }

    const expectedInitials = displayedFullName.split(' ').map(name => name[0]).join('').toUpperCase();
    const displayedInitials = (await actionHelper.getTextByLocator(this.Elements.loggedInUserInitialsText)).trim();
    if (displayedInitials !== expectedInitials) {
      throw new Error(`Expected initials "${expectedInitials}", but found "${displayedInitials}"`);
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
    const workOrderCountText = await actionHelper.getTextByLocator(this.Elements.defaultWorkOrderCountField);
    const workOrderCount = parseInt(workOrderCountText, 10);
    if (isNaN(workOrderCount)) {
        throw new Error(`Could not parse a valid work order count from "${workOrderCountText}".`);
    }
    if (workOrderCount !== expected_work_order_count) {
        throw new Error(`Expected work order count "${expected_work_order_count}" but found "${workOrderCount}" in ${work_order_view} view`);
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
    await actionHelper.waitForSelector('.MuiTableBody-root');
  }

  async assertNoOpenJobsMessage(expected_message:string){
    const actualMessage = await actionHelper.getTextByLocator(this.Elements.noOpenJobsToDisplay_message);
    if (actualMessage.trim() !== expected_message) {
      throw new Error(`Expected message "${expected_message}", but found "${actualMessage.trim()}"`);
    }
  }

  async clickOnAddNewJobButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.clickByLocator(this.Elements.newJobButton);
    await actionHelper.waitForSelector(this.Elements.addNewJobText);
  }

  async clickOnClosedJobsButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.waitForSelector(this.Elements.closedJobsButton);
    await actionHelper.clickByLocator(this.Elements.closedJobsButton);
  }

  async validateViewDetailsButtonDisplayed(){
    await actionHelper.waitForSelector(this.Elements.workOrderListTableView);
    const rows = await this.page.locator(this.Elements.workOrderListTableView);
    const rowCount = await rows.count();
    for (let i = 0; i < rowCount; i++) {
      const viewDetailsButton = rows.nth(i).locator(this.Elements.viewDetailsButton);
      await expect(viewDetailsButton, `Row ${i + 1}: View Details button not found or not visible`).toBeVisible();
    }
  }

  async workOrderPresent(colorCode: string, roNumber: string, make: string, model: string, year: string): Promise<boolean> {
    await actionHelper.customWait(1);
    const colorCodeText = await actionHelper.getTextByLocator(this.Elements.colorCodeText);
    const roNumberText = await actionHelper.getTextByLocator(this.Elements.roNumberText);
    const makeText = await actionHelper.getTextByLocator(this.Elements.makeText);
    const modelText = await actionHelper.getTextByLocator(this.Elements.modelText);
    const yearText = await actionHelper.getTextByLocator(this.Elements.yearText);

    return (
      (colorCodeText ?? '').trim().toLowerCase() === colorCode.trim().toLowerCase() &&
      (roNumberText ?? '').trim().toLowerCase() === roNumber.trim().toLowerCase() &&
      (makeText ?? '').trim().toLowerCase() === make.trim().toLowerCase() &&
      (modelText ?? '').trim().toLowerCase() === model.trim().toLowerCase() &&
      (yearText ?? '').trim().toLowerCase() === year.trim().toLowerCase()
    );
  }

  async clickOnMyJobsButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.waitForSelector(this.Elements.myJobsButton);
      await actionHelper.clickByLocator(this.Elements.myJobsButton);
  }

  async clickOnUnassignedJobsButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.waitForSelector(this.Elements.unassignedJobsButton);
    await actionHelper.clickByLocator(this.Elements.unassignedJobsButton);
  }

  async getJobCount() {
    const countText = await actionHelper.getTextByLocator(this.Elements.myJobsButton);
    const numberOnly = countText.replace(/\D/g, '');
    if (!numberOnly) {
        throw new Error(`Count not found in text: ${countText}`);
    }
    return parseInt(numberOnly, 10);
  }

  async validateFirstCardFieldValues(roNumber: string) {
    const roExpectedOption = ['RO #'];
    const otherFieldExpectedOptions = ['Car Details', 'Color Code', 'Delivery', 'Paint Hrs.'];
    const firstCard = await actionHelper.getByLocator(this.Elements.workOrderListCardView, 0);
    const otherFieldActualOptions = await firstCard.locator(this.Elements.cardViewField).allTextContents();
    const roActualText = await firstCard.locator('h6').first().textContent();
    expect(otherFieldActualOptions).toEqual(otherFieldExpectedOptions);
    expect(roActualText).toContain(roExpectedOption[0] + roNumber);
  }

  async validatePaintHrsAndDeliveryDateForNewJob(){
    const paintHrsText = await actionHelper.getTextByLocator(this.Elements.paintHrsText);
    const paintHrs = Number(paintHrsText?.trim());

    if (isNaN(paintHrs) || paintHrs < 1 || paintHrs > 20) {
        throw new Error(`Paint Hrs value "${paintHrsText}" is not valid (should be 1-20).`);
    }
    const deliveryDateText = await actionHelper.getTextByLocator(this.Elements.deliveryDateText);
    if (!deliveryDateText || !deliveryDateText.trim()) {
        throw new Error(`Delivery Date text is missing or empty: "${deliveryDateText}"`);
    }
    const [month, day, year] = deliveryDateText.trim().split('/').map(Number);
    const deliveryDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expectedDeliveryDate = new Date(today);
    expectedDeliveryDate.setDate(today.getDate() + 7);
    const formatDate = (date: Date) => 
        `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

    if (formatDate(deliveryDate) !== formatDate(expectedDeliveryDate)) {
        throw new Error(
          `Delivery Date "${deliveryDateText}" is not exactly 7 days from today (should be ${formatDate(expectedDeliveryDate)}).`
        );
    }
  }

  async clickOnStartButton(){
    await actionHelper.clickByLocator(this.Elements.startButton);
  }

  async assertFormulaSearchResult(expected_text: string){
    const formulaSearchResultText = await actionHelper.getTextByLocator(this.Elements.formulaSearchResultText);
    const formulaResultsTextClean = formulaSearchResultText?.trim();
    if (!formulaResultsTextClean?.startsWith(expected_text)) {
      throw new Error(`Text should start with "${expected_text}" but found "${formulaResultsTextClean}"`);
    }
  }

  async clickOnEditWorkOrderCardViewButton(){
    await actionHelper.clickByLocator(this.Elements.editWorkOrderCardViewButton, 0);
    await actionHelper.waitForSelector(this.Elements.repairOrderText);
  }

  async isWorkOrderWithRONumberPresent(roNumber: string): Promise<boolean> {
    await actionHelper.customWait(1);

    const columnLocator = await this.page.locator(this.Elements.roNumberColumnSelector);
    const rowCount = await columnLocator.count();

    for (let i = 0; i < rowCount; i++) {
      const roNumberText = await actionHelper.getTextByLocator(this.Elements.roNumberColumnSelector, i, 3000);
      if ((roNumberText ?? '').trim().toLowerCase() === roNumber.trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  async dashboardButtonExist(button: string, status: boolean) {
      const buttonItem = this.Elements.dashboardMenuItemTitle(button);
      console.log(`Status value is: ${status}`);
      try {
         if (status) {
            // Assert that the button is visible
            await assertHelper.toBeVisible(buttonItem);
         }
         if (!status) {
            // Assert that the button is not visible
            await assertHelper.notToBeVisible(buttonItem);
         }
      } catch (error: any) {
         // Log and rethrow error for debugging
         throw new Error(chalk.red(`Error handling button status for ${button}: ${error.message}`));
      }
   }

   async clickMoreButton() {
      await actionHelper.clickByLocator(this.Elements.moreButton);
   }
}