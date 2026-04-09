import { Page, expect } from "@playwright/test";
import chalk from "chalk";
import AssertHelper from "../../../support/commands/assertHelper";
import ActionHelper from "../../../support/commands/actionHelper";
import LoginPage from "./loginPage";

export default class DashboardPage {


  constructor(private page: Page, private actionHelper: ActionHelper, private assertHelper: AssertHelper, private loginPage: LoginPage) {
  }

  private Elements = {
    //button
    userMenuButton: this.page.locator('div.gcp-user-menu--chevron[aria-label="Open User Menu"]'),
    logoutMenuItem: this.page.locator('li.MuiMenuItem-root:has(.filled-icon:has-text("logout"))'),
    nextPageButton: this.page.locator('[aria-label="Go to next page"]'),
    cardViewToggleButton: this.page.locator('[value="cards"]'),
    tableViewToggleButton: this.page.locator('[value="table"]'),
    newJobButton: this.page.locator('text="NEW JOB"'),
    closedJobsButton: this.page.locator('//button[@aria-label="Closed Jobs"]'),
    myJobsButton: this.page.locator('//button[@aria-label="My Jobs"]'),
    myJobsCount: this.page.locator('//button[@aria-label="My Jobs"]//span[contains(@class, "WorkOrderTabs_count")]'),
    otherJobsButton: this.page.locator('//button[@aria-label="Unassigned Jobs"]'),
    viewJobButton: this.page.locator('text="VIEW JOB"'),
    workOrderCardViewLayout: this.page.locator('div[class*="work-order-table_cardLayout"]'),
    //text
    painterHubText: this.page.locator('text="Painter Hub"'),
    painterHubParagraph: this.page.locator('p.MuiTypography-root.MuiTypography-body1.mui-1hw2ll9'),
    collisionCoreLogo: this.page.locator('[alt="My Collision Core Logo"]'),
    loggedInUsernameText: this.page.locator('span.gcp-user-menu--name'),
    loggedInUserInitialsText: this.page.locator('div.gcp-user-menu--avatar'),
    workOrderHeader: this.page.locator('[class*="WorkOrderTabs_tabLabel"]'),
    workOrderListTableView: this.page.locator('[class*="MuiTable-root"] tbody tr'),
    workOrderListCardView: this.page.locator('[class*="work-order-table_cardLayout"]'),
    noOpenJobsToDisplay_message: this.page.locator('td.MuiTableCell-body'),
    workOrderTableHeader: this.page.locator('table thead tr th'),
    addANewJobUIText: this.page.locator('text="Add a New Job"'),
    addNewJobMobileText: this.page.locator('text="Add New Job"'),
    colorCodeText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(2)'),
    roNumberText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(3)'),
    makeText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(4)'),
    modelText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(5)'),
    yearText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(6)'),
    paintHrsText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(7)'),
    deliveryDateText: this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(8)'),
    cardViewField: this.page.locator('p[class*="work-order-table_cardHeader"]'),
    defaultWorkOrderCountField: this.page.locator('[aria-haspopup="listbox"]'),
    orderDetailsText: this.page.locator('h6:has-text("Order Details")'),
    repairOrderText: this.page.locator('//*[contains(text(), "Repair Order:")]'),
    orderDetailsFormCloseButton: this.page.locator('//h6[contains(text(),"Repair Order:")]//..//following-sibling::div'),
    roNumberTableViewColumnSelector: this.page.locator('[class*="MuiTableBody-root"] tr td:nth-child(3)'),
    roNumberCardViewColumnSelector: this.page.locator('[class*="MuiCardActionArea-root"] h6'),
    editDetailsButton: this.page.locator('//button[contains(@class, "OrderDetails_editButton") or @aria-label="Edit work order" or .//p[normalize-space(text())="EDIT DETAILS"]]'),
    closedWorkOrderButton: this.page.locator('[data-testid="close-workorder-button"]'),
    alertMessageText: this.page.locator('[class*="MuiAlert-message"]'),
    //sidebar
    dashboardSidebarItem: this.page.locator('span.gcp-sidebar-item[aria-label="Dashboard"]'),
    //mobile responsiveness
    dashboardMenuItemTitle: (value: string) => this.page.locator(`span.gcp-sidebar-item--title:has-text("${value}")`),
    moreButton: this.page.locator('span.gcp-sidebar-item--title:has-text("More")'),
    backToDashboardButton: this.page.locator('[aria-label="Back to Dashboard"]'),
    //dialog box
    editDrawerDialogBox: this.page.locator('div[role="dialog"]').filter({ hasText: 'Review & Merge ROs' }),
  }

  async clickLogoutButton() {
    if (!(await this.loginPage.isLoginSuccessful())) {
      throw new Error("User is not logged in.");
    }
    await this.actionHelper.click(this.Elements.userMenuButton);
    await this.actionHelper.customWait(1);
    await this.actionHelper.waitForSelector(this.Elements.logoutMenuItem, 30000);
    await this.actionHelper.click(this.Elements.logoutMenuItem);
    await this.actionHelper.customWait(5);
    //To-Do//await this.page.waitForURL(/https:\/\/pcg-automotive-paintershub-jx-staging\.np-collisioncore\.shwaks\.com\//, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  async assertPainterHubApplicationName(applicationName: string) {
    await this.assertHelper.toHaveText(this.Elements.painterHubParagraph, applicationName);
  }

  getElements() {
    return this.Elements;
  }

  async isCollisionCoreLogoVisible() {
    return await this.assertHelper.isVisible(this.Elements.collisionCoreLogo);
  }

  async validateLoggedInUserDetails(expectedFullName: string) {
    const displayedFullNameRaw = await this.actionHelper.getText(this.Elements.loggedInUsernameText);
    if (!displayedFullNameRaw) {
      throw new Error('Could not retrieve logged in username text');
    }
    const displayedFullName = displayedFullNameRaw.trim();
    if (displayedFullName !== expectedFullName.trim()) {
      throw new Error(`Expected full name "${expectedFullName}", but found "${displayedFullName}"`);
    }

    const expectedInitials = displayedFullName.split(' ').map(name => name[0]).join('').toUpperCase();
    const displayedInitialsRaw = await this.actionHelper.getText(this.Elements.loggedInUserInitialsText);
    if (!displayedInitialsRaw) {
      throw new Error('Could not retrieve logged in user initials text');
    }
    const displayedInitials = displayedInitialsRaw.trim();
    if (displayedInitials !== expectedInitials) {
      throw new Error(`Expected initials "${expectedInitials}", but found "${displayedInitials}"`);
    }
  }

  async validateJobHeaderTabsCountAndText() {
    const expectedHeaders = ['My Jobs', 'Other Jobs', 'Closed Jobs'];
    const headerElements = this.Elements.workOrderHeader;
    const actualCount = await headerElements.count();

    if (actualCount !== expectedHeaders.length) {
      throw new Error(`Expected headers "${expectedHeaders.length}", but found "${actualCount}"`);
    }

    for (let i = 0; i < actualCount; i++) {
      const headerText = await this.actionHelper.getText(headerElements, i);
      if (!headerText) {
        throw new Error(`Could not retrieve header text at index ${i}`);
      }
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

  async validateNumberOfWorkOrderForTableAndCardView(expectedWorkOrderCount: number, workOrderView: string) {
    await this.actionHelper.waitforLoadPage();
    const workOrderCountText = await this.actionHelper.getText(this.Elements.defaultWorkOrderCountField);
    if (!workOrderCountText) {
      throw new Error('Could not retrieve work order count text');
    }
    const workOrderCount = parseInt(workOrderCountText, 10);
    if (isNaN(workOrderCount)) {
      throw new Error(`Could not parse a valid work order count from "${workOrderCountText}".`);
    }
    if (workOrderCount !== expectedWorkOrderCount) {
      throw new Error(`Expected work order count "${expectedWorkOrderCount}" but found "${workOrderCount}" in ${workOrderView} view`);
    }
  }

  async clickOnNextPageButton() {
    await this.actionHelper.click(this.Elements.nextPageButton);
  }

  async clickOnCardViewToggleButton() {
    await this.actionHelper.click(this.Elements.cardViewToggleButton);
    await this.actionHelper.waitForSelector(this.page.locator('.MuiGrid-root'));
    await this.actionHelper.customWait(1);
  }

  async clickOnTableViewToggleButton() {
    await this.actionHelper.click(this.Elements.tableViewToggleButton);
    await this.actionHelper.waitForSelector(this.page.locator('.MuiTableBody-root'));
    await this.actionHelper.customWait(1);
  }

  async assertNoOpenJobsMessage(expectedMessage: string) {
    const actualMessage = await this.actionHelper.getText(this.Elements.noOpenJobsToDisplay_message);
    if (!actualMessage) {
      throw new Error('Could not retrieve no open jobs message text');
    }
    if (actualMessage.trim() !== expectedMessage) {
      throw new Error(`Expected message "${expectedMessage}", but found "${actualMessage.trim()}"`);
    }
  }

  async clickOnAddNewJobButtonInUI() {
    await this.actionHelper.waitforLoadPage();
    await this.actionHelper.click(this.Elements.newJobButton);
    await this.actionHelper.waitForSelector(this.Elements.addANewJobUIText);
  }

  async clickOnAddNewJobButtonInMobile() {
    await this.actionHelper.waitforLoadPage();
    await this.actionHelper.click(this.Elements.newJobButton);
    await this.actionHelper.waitForSelector(this.Elements.addNewJobMobileText);
  }

  async clickOnClosedJobsButton() {
    await this.actionHelper.waitforLoadPage();
    await this.actionHelper.waitForSelector(this.Elements.closedJobsButton);
    await this.actionHelper.click(this.Elements.closedJobsButton);
  }

  async validateViewJobsButtonDisplayed() {
    await this.actionHelper.waitForSelector(this.Elements.workOrderListTableView);
    const rows = this.Elements.workOrderListTableView;
    const rowCount = await rows.count();
    for (let i = 0; i < rowCount; i++) {
      const viewJobButton = rows.nth(i).locator(this.Elements.viewJobButton);
      await expect(viewJobButton, `Row ${i + 1}: View job button not found or not visible`).toBeVisible();
    }
  }

  async workOrderPresent(colorCode: string, roNumber: string, make: string, year: string): Promise<boolean> {
    await this.actionHelper.customWait(1);
    const colorCodeText = await this.actionHelper.getText(this.Elements.colorCodeText);
    const roNumberText = await this.actionHelper.getText(this.Elements.roNumberText);
    const makeText = await this.actionHelper.getText(this.Elements.makeText);
    const yearText = await this.actionHelper.getText(this.Elements.yearText);

    return (
      (colorCodeText ?? '').trim() === colorCode.trim() &&
      (roNumberText ?? '').trim() === roNumber.trim() &&
      (makeText ?? '').trim() === make.trim() &&
      (yearText ?? '').trim() === year.trim()
    );
  }

  async clickOnMyJobsButton() {
    await this.actionHelper.waitforLoadPage();
    await this.actionHelper.waitForSelector(this.Elements.myJobsButton);
    await this.actionHelper.click(this.Elements.myJobsButton);
  }

  async clickOnOtherJobsButton() {
    await this.actionHelper.waitforLoadPage();
    await this.actionHelper.waitForSelector(this.Elements.otherJobsButton);
    await this.actionHelper.click(this.Elements.otherJobsButton);
  }

  async getJobCount(): Promise<number> {
    const countText = await this.actionHelper.getText(this.Elements.myJobsCount);
    if (!countText) {
      throw new Error('Could not retrieve job count text');
    }
    const numberString = countText.replace(/[()]/g, '').trim();

    if (!numberString || isNaN(Number(numberString))) {
      throw new Error(`Count not found or not a number in text: ${countText}`);
    }
    return Number(numberString);
  }

  async validateFirstCardFieldValues(roNumber: string) {
    const expectedOtherFields = ['Car Details', 'Color Code', 'Delivery', 'Paint Hrs.'];
    await this.actionHelper.customWait(2);
    const firstCard = await this.Elements.workOrderListCardView.nth(0);
    const actualOtherFields = await firstCard.locator(this.Elements.cardViewField).allTextContents();
    const [roLabel, roValue] = await firstCard
      .locator('h6')
      .first()
      .evaluate(node =>
        Array.from(node.childNodes)
          .filter(n => n.nodeType === Node.TEXT_NODE)
          .map(n => n.textContent?.trim())
          .filter(Boolean));

    expect.soft(roLabel).toBe('RO #');
    expect.soft(roValue).toBe(roNumber);
    expect.soft(actualOtherFields).toEqual(expectedOtherFields);
  }

  async validatePaintHrsAndDeliveryDateInDashboardPage() {
    const paintHrsText = await this.actionHelper.getText(this.Elements.paintHrsText);
    const paintHrs = Number(paintHrsText?.trim());

    if (isNaN(paintHrs) || paintHrs < 1 || paintHrs > 20) {
      throw new Error(`Paint Hrs value "${paintHrsText}" is not valid (should be 1-20).`);
    }
    const deliveryDateText = await this.actionHelper.getText(this.Elements.deliveryDateText);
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

  async clickOnViewJobButton() {
    await this.actionHelper.click(this.Elements.viewJobButton);
  }

  async assertOrderDetailsText(expectedText: string) {
    await this.actionHelper.waitForSelector(this.Elements.orderDetailsText);
    const orderDetailsText = await this.actionHelper.getText(this.Elements.orderDetailsText);
    const orderDetailsTextClean = orderDetailsText?.trim();
    if (!orderDetailsTextClean?.startsWith(expectedText)) {
      throw new Error(`Text should start with "${expectedText}" but found "${orderDetailsTextClean}"`);
    }
  }

  async clickOnEditWorkOrderCardViewButton() {
    await this.actionHelper.waitForSelector(this.Elements.workOrderCardViewLayout);
    await this.actionHelper.click(this.Elements.workOrderCardViewLayout, 0);
    await this.actionHelper.waitForSelector(this.Elements.orderDetailsText);
    await this.actionHelper.click(this.Elements.editDetailsButton);
    await this.actionHelper.waitForSelector(this.Elements.repairOrderText);
  }

  async isWorkOrderWithRONumberPresentInTableView(roNumber: string): Promise<boolean> {
    await this.actionHelper.customWait(1);

    const columnLocator = this.Elements.roNumberTableViewColumnSelector;
    const rowCount = await columnLocator.count();

    for (let i = 0; i < rowCount; i++) {
      const roNumberText = await this.actionHelper.getText(this.Elements.roNumberTableViewColumnSelector, i, 3000);
      if ((roNumberText ?? '').trim().toLowerCase() === roNumber.trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  async isWorkOrderWithRONumberPresentInCardView(roNumber: string): Promise<boolean> {
    await this.actionHelper.customWait(1);

    await this.actionHelper.waitForSelector(this.Elements.roNumberCardViewColumnSelector);
    const cardLocator = this.Elements.roNumberCardViewColumnSelector;
    const cardCount = await cardLocator.count();
    const targetRONumber = roNumber.trim();

    for (let i = 0; i < cardCount; i++) {
      let roNumberText = await this.actionHelper.getText(this.Elements.roNumberCardViewColumnSelector, i, 3000);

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
        await this.assertHelper.toBeVisible(buttonItem);
      }
      if (!status) {
        // Assert that the button is not visible
        await this.assertHelper.notToBeVisible(buttonItem);
      }
    } catch (error: any) {
      // Log and rethrow error for debugging
      throw new Error(chalk.red(`Error handling button status for ${button}: ${error.message}`));
    }
  }

  async clickMoreButton() {
    await this.actionHelper.click(this.Elements.moreButton);
  }

  async isViewJobButtonDisplayed() {
    return this.assertHelper.isVisible(this.Elements.viewJobButton);
  }

  async openCardViewAndWaitForOrderDetails() {
    await this.actionHelper.waitForSelector(this.Elements.workOrderCardViewLayout);
    await this.actionHelper.click(this.Elements.workOrderCardViewLayout, 0);
    await this.actionHelper.waitForSelector(this.Elements.orderDetailsText);
  }

  async isActionBarDisplayed() {
    const favVisible = await this.page.locator('p:has-text("ADD FAVORITE")').isVisible().catch(() => false);
    const formulaVisible = await this.page.locator('p:has-text("ADD FORMULA")').isVisible().catch(() => false);
    const editVisible = await this.page.locator('p:has-text("EDIT DETAILS")').isVisible().catch(() => false);

    return favVisible || formulaVisible || editVisible;
  }

  async clickOnClosedWorkOrderButton() {
    await this.actionHelper.click(this.Elements.closedWorkOrderButton);
    await this.actionHelper.customWait(2);
  }

  async clickOnOrderDetailsFormCloseButton() {
    await this.actionHelper.click(this.Elements.orderDetailsFormCloseButton);
  }

  async clickOnBackToDashboardButton() {
    await this.actionHelper.waitForSelector(this.Elements.backToDashboardButton);
    await this.actionHelper.click(this.Elements.backToDashboardButton);
  }

  async verifyAlertMessage(message: string) {
    await this.actionHelper.waitForSelector(this.Elements.alertMessageText);
    const alertText = await this.actionHelper.getText(this.Elements.alertMessageText);
    expect.soft((alertText ?? '').trim()).toBe(message);
    await this.Elements.editDrawerDialogBox.waitFor({ state: 'hidden', timeout: 30000 });
  }

  async getFirstCardRoNumber(): Promise<string> {
    await this.actionHelper.customWait(2);
    const [roLabel, roValue] = await this.Elements.workOrderListCardView
    .locator("h6")
    .first()
    .evaluate((node) =>
      Array.from(node.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => (n.textContent ?? "").trim())
        .filter(Boolean)
    );

    expect.soft(roLabel).toBe("RO #");
    expect(roValue, "RO value not found on first card").toBeTruthy();

    return roValue as string;
  }

  async getAllRoNumbersFromCards(): Promise<string[]> {
    const roTexts = await this.Elements.workOrderListCardView.locator("h6");

    const roNumbers = await roTexts.evaluateAll((els) =>
    els
      .map((e) => (e.textContent ?? '').trim())
      .map((t) => t.match(/\b\d+\b/)?.[0]) // grab the first number
      .filter((n): n is string => Boolean(n))
    );

    return roNumbers;
}

  async expectRoNotPresent(targetRo: string) {
    const roNumbers = await this.getAllRoNumbersFromCards();
    expect.soft(roNumbers, `RO ${targetRo} should not be present`).not.toContain(targetRo);
  }

  async expectBothRoNumbersDisplayed(roNumbersToFind: string[]): Promise<void> {
    const roNumbersOnDashboard = await this.getAllRoNumbersFromCards();

    for (const ro of roNumbersToFind) {
      const normalized = String(ro ?? '').trim();
      expect(normalized, 'RO number was empty/undefined').toBeTruthy();

      expect.soft(
        roNumbersOnDashboard,
        `Expected RO ${normalized} on dashboard. Found: ${roNumbersOnDashboard.join(', ')}`
      ).toContain(normalized);
    }
  }

  private cardByRo(ro: string){
    return this.page.locator('//button[contains(@class,"MuiCardActionArea-root")]')
      .filter({ hasText: ro });
  }

  async assertBmsCardInfo(expected: {
    repairOrderId: string;
    modelYear: string;
    makeDesc: string;
    modelName: string;
    deliveryDateTime: string; 
    paintHours: string;      
  }) {
    const card = this.cardByRo(expected.repairOrderId);

    await expect(card).toBeVisible();
    await expect.soft(card).toContainText(expected.repairOrderId);

    const yearMakeModel = `${expected.modelYear} ${expected.makeDesc} ${expected.modelName}`.replace(/\s+/g, ' ').trim();
    await expect.soft(card).toContainText(yearMakeModel);

    const ymd = expected.deliveryDateTime.slice(0, 10); // YYYY-MM-DD
    const [Y, M, D] = ymd.split('-');
    const m = Number(M);
    const d = Number(D);
    const yy = Y.slice(-2);

    const expectedDeliveryDate = new RegExp(`0?${m}\\/0?${d}\\/(?:${yy}|${Y})`);
    await expect.soft(card).toContainText(expectedDeliveryDate);

    const paint = String(expected.paintHours).trim();
    const expectedPaintHours = new RegExp(`${paint}(?:\\.0+)?\\s*`);
    await expect.soft(card).toContainText(expectedPaintHours);
  }

  async assertOnlyOneWorkOrderCardForRO(ro: string): Promise<void> {
    await expect(this.cardByRo(ro), `Expected exactly 1 work order card for RO ${ro}`).toHaveCount(1);
  }
}