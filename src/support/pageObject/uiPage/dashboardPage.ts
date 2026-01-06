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
    closedJobsButton: '//button[@aria-label="Closed Jobs"]',
    myJobsButton: '//button[@aria-label="My Jobs"]',
    myJobsCount: '//button[@aria-label="My Jobs"]//span[contains(@class, "WorkOrderTabs_count")]',
    otherJobsButton: '//button[@aria-label="Unassigned Jobs"]',
    viewJobButton: 'text="VIEW JOB"',
    workOrderCardViewLayout: 'div[class*="work-order-table_cardLayout"]',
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
    addANewJobUIText: 'text="Add a New Job"',
    addNewJobMobileText: 'text="Add New Job"',
    colorCodeText: '[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(2)',
    roNumberText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(3)',
    makeText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(4)',
    modelText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(5)',
    yearText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(6)',
    paintHrsText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(7)',
    deliveryDateText:'[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(8)',
    cardViewField: 'p[class*="work-order-table_cardHeader"]',
    defaultWorkOrderCountField: '[aria-haspopup="listbox"]',
    orderDetailsText: 'h6:has-text("Order Details")',
    repairOrderText: '//*[contains(text(), "Repair Order:")]',
    orderDetailsFormCloseButton: '//h6[contains(text(),"Repair Order:")]//..//following-sibling::div',
    roNumberTableViewColumnSelector: '[class*="MuiTableBody-root"] tr td:nth-child(3)',
    roNumberCardViewColumnSelector: '[class*="MuiCardActionArea-root"] h6',
    editDetailsButton: '//button[contains(@class, "OrderDetails_editButton") or @aria-label="Edit work order" or .//p[normalize-space(text())="EDIT DETAILS"]]',
    closedWorkOrderButton: '[data-testid="close-workorder-button"]',
    alertMessageText: '[class*="MuiAlert-message"]',
    //sidebar
    dashboardSidebarItem: 'span.gcp-sidebar-item[aria-label="Dashboard"]',
    //mobile responsiveness
    dashboardMenuItemTitle: (value: string) => `span.gcp-sidebar-item--title:has-text("${value}")`,
    moreButton: 'span.gcp-sidebar-item--title:has-text("More")',
    backToDashboardButton: '[aria-label="Back to Dashboard"]',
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
    const expectedHeaders = ['My Jobs', 'Other Jobs', 'Closed Jobs'];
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
    await actionHelper.waitForSelector('.MuiGrid-root');
    await actionHelper.customWait(1);
  }

  async clickOnTableViewToggleButton(){
    await actionHelper.clickByLocator(this.Elements.tableViewToggleButton);
    await actionHelper.waitForSelector('.MuiTableBody-root');
    await actionHelper.customWait(1);
  }

  async assertNoOpenJobsMessage(expected_message:string){
    const actualMessage = await actionHelper.getTextByLocator(this.Elements.noOpenJobsToDisplay_message);
    if (actualMessage.trim() !== expected_message) {
      throw new Error(`Expected message "${expected_message}", but found "${actualMessage.trim()}"`);
    }
  }

  async clickOnAddNewJobButtonInUI() {
    await actionHelper.waitforLoadPage();
    await actionHelper.clickByLocator(this.Elements.newJobButton);
    await actionHelper.waitForSelector(this.Elements.addANewJobUIText);
  }

  async clickOnAddNewJobButtonInMobile() {
    await actionHelper.waitforLoadPage();
    await actionHelper.clickByLocator(this.Elements.newJobButton);
    await actionHelper.waitForSelector(this.Elements.addNewJobMobileText);
  }

  async clickOnClosedJobsButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.waitForSelector(this.Elements.closedJobsButton);
    await actionHelper.clickByLocator(this.Elements.closedJobsButton);
  }

  async validateViewJobsButtonDisplayed(){
    await actionHelper.waitForSelector(this.Elements.workOrderListTableView);
    const rows = await this.page.locator(this.Elements.workOrderListTableView);
    const rowCount = await rows.count();
    for (let i = 0; i < rowCount; i++) {
      const viewJobButton = rows.nth(i).locator(this.Elements.viewJobButton);
      await expect(viewJobButton, `Row ${i + 1}: View job button not found or not visible`).toBeVisible();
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

  async clickOnOtherJobsButton(){
    await actionHelper.waitforLoadPage();
    await actionHelper.waitForSelector(this.Elements.otherJobsButton);
    await actionHelper.clickByLocator(this.Elements.otherJobsButton);
  }

  async getJobCount(): Promise<number> {
    const countText = await actionHelper.getTextByLocator(this.Elements.myJobsCount);
    const numberString = countText.replace(/[()]/g, '').trim();

    if (!numberString || isNaN(Number(numberString))) {
        throw new Error(`Count not found or not a number in text: ${countText}`);
    }
    return Number(numberString);
  }

  async validateFirstCardFieldValues(roNumber: string) {
    const expectedOtherFields = ['Car Details', 'Color Code', 'Delivery', 'Paint Hrs.'];
    await actionHelper.customWait(2);
    const firstCard = await actionHelper.getByLocator(this.Elements.workOrderListCardView, 0);
    const actualOtherFields = await firstCard.locator(this.Elements.cardViewField).allTextContents();
    const [roLabel, roValue] = await firstCard
      .locator('h6')
      .first()
      .evaluate(node =>
      Array.from(node.childNodes)
      .filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent?.trim())
      .filter(Boolean));

    expect(roLabel).toBe('RO #');
    expect(roValue).toBe(roNumber);
    expect(actualOtherFields).toEqual(expectedOtherFields);
  }

  async validatePaintHrsAndDeliveryDateInDashboardPage(){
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

  async clickOnViewJobButton(){
    await actionHelper.clickByLocator(this.Elements.viewJobButton);
  }

  async assertOrderDetailsText(expected_text: string){
    const orderDetailsText = await actionHelper.getTextByLocator(this.Elements.orderDetailsText);
    const orderDetailsTextClean = orderDetailsText?.trim();
    if (!orderDetailsTextClean?.startsWith(expected_text)) {
      throw new Error(`Text should start with "${expected_text}" but found "${orderDetailsTextClean}"`);
    }
  }

  async clickOnEditWorkOrderCardViewButton(){
    await actionHelper.waitForSelector(this.Elements.workOrderCardViewLayout);
    await actionHelper.clickByLocator(this.Elements.workOrderCardViewLayout, 0);
    await actionHelper.waitForSelector(this.Elements.orderDetailsText);
    await actionHelper.clickByLocator(this.Elements.editDetailsButton);
    await actionHelper.waitForSelector(this.Elements.repairOrderText);
  }

  async isWorkOrderWithRONumberPresentInTableView(roNumber: string): Promise<boolean> {
    await actionHelper.customWait(1);

    const columnLocator = await this.page.locator(this.Elements.roNumberTableViewColumnSelector);
    const rowCount = await columnLocator.count();

    for (let i = 0; i < rowCount; i++) {
      const roNumberText = await actionHelper.getTextByLocator(this.Elements.roNumberTableViewColumnSelector, i, 3000);
      if ((roNumberText ?? '').trim().toLowerCase() === roNumber.trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  async isWorkOrderWithRONumberPresentInCardView(roNumber: string): Promise<boolean> {
    await actionHelper.customWait(1);

    await actionHelper.waitForSelector(this.Elements.roNumberCardViewColumnSelector);
    const cardLocator = await this.page.locator(this.Elements.roNumberCardViewColumnSelector);
    const cardCount = await cardLocator.count();
    const targetRONumber = roNumber.trim();

    for (let i = 0; i < cardCount; i++) {
        let roNumberText = await actionHelper.getTextByLocator(this.Elements.roNumberCardViewColumnSelector, i, 3000);

        const match = (roNumberText ?? '').match(/\d+/);
        const extractedDigits = match ? match[0] : "";

        if (extractedDigits === targetRONumber) {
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

  async isViewJobButtonDisplayed(){
    return assertHelper.isVisible(this.Elements.viewJobButton);
  }

  async openCardViewAndWaitForOrderDetails(){
    await actionHelper.waitForSelector(this.Elements.workOrderCardViewLayout);
    await actionHelper.clickByLocator(this.Elements.workOrderCardViewLayout, 0);
    await actionHelper.waitForSelector(this.Elements.orderDetailsText);
  }

  async isActionBarDisplayed() {
    const favVisible = await this.page.locator('p:has-text("ADD FAVORITE")').isVisible().catch(() => false);
    const formulaVisible = await this.page.locator('p:has-text("ADD FORMULA")').isVisible().catch(() => false);
    const editVisible = await this.page.locator('p:has-text("EDIT DETAILS")').isVisible().catch(() => false);

    return favVisible || formulaVisible || editVisible;
  }
 
  async clickOnClosedWorkOrderButton(){
    await actionHelper.clickByLocator(this.Elements.closedWorkOrderButton);
    await actionHelper.customWait(2);
  }

  async clickOnOrderDetailsFormCloseButton(){
    await actionHelper.clickByLocator(this.Elements.orderDetailsFormCloseButton);
  }

  async clickOnBackToDashboardButton(){
    await actionHelper.waitForSelector(this.Elements.backToDashboardButton);
    await actionHelper.clickByLocator(this.Elements.backToDashboardButton);
  }

  async verifyAlertMessage(message: string) {
    await actionHelper.waitForSelector(this.Elements.alertMessageText);
    const alertText = await actionHelper.getTextByLocator(this.Elements.alertMessageText);
    expect(alertText?.trim()).toBe(message);
  }
}