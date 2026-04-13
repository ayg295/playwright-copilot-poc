import { Page, expect } from "@playwright/test";
import LoginPage from "./loginPage";

export default class DashboardPage {


  constructor(private page: Page, private loginPage: LoginPage) { }

  readonly userMenuButton = this.page.locator('div.gcp-user-menu--chevron[aria-label="Open User Menu"]');
  readonly logoutMenuItem = this.page.getByRole('menuitem', { name: new RegExp('Logout', 'i') });
  readonly nextPageButton = this.page.locator('[aria-label="Go to next page"]');
  readonly cardViewToggleButton = this.page.locator('[value="cards"]');
  readonly tableViewToggleButton = this.page.locator('[value="table"]');
  readonly newJobButton = this.page.getByRole('link', { name: new RegExp('NEW JOB', 'i') });
  readonly closedJobsButton = this.page.getByRole('tab', { name: new RegExp('Closed Jobs', 'i') });
  readonly myJobsButton = this.page.getByRole('tab', { name: new RegExp('My Jobs', 'i') });
  readonly otherJobsButton = this.page.getByRole('tab', { name: new RegExp('Unassigned Jobs', 'i') });
  readonly viewJobButton = this.page.getByRole('button', { name: new RegExp('VIEW JOB', 'i') });
  //text
  readonly painterHubText = this.page.locator('text="Painter Hub"');
  readonly painterHubParagraph = this.page.locator('p.MuiTypography-root.MuiTypography-body1.mui-1hw2ll9');
  readonly collisionCoreLogo = this.page.locator('[alt="My Collision Core Logo"]');
  readonly loggedInUsernameText = this.page.locator('span.gcp-user-menu--name');
  readonly loggedInUserInitialsText = this.page.locator('div.gcp-user-menu--avatar');
  readonly workOrderHeader = this.page.locator('[class*="WorkOrderTabs_tabLabel"]');
  readonly workOrderListTableView = this.page.locator('[class*="MuiTable-root"] tbody tr');
  readonly workOrderListCardView = this.page.locator('.MuiCard-root[class*="work-order-table-module"]');
  readonly roNumberCardView = this.page.locator('[class*="MuiCardActionArea-root"] h6');
  readonly noOpenJobsToDisplay_message = this.page.locator('td.MuiTableCell-body');
  readonly workOrderTableHeader = this.page.locator('table thead tr th');
  readonly colorCodeText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(2)');
  readonly roNumberText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(3)');
  readonly makeText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(4)');
  readonly modelText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(5)');
  readonly yearText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(6)');
  readonly paintHrsText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(7)');
  readonly deliveryDateText = this.page.locator('[class*="MuiTableBody-root"] tr:nth-child(1) td:nth-child(8)');
  readonly cardViewField = this.page.locator('p[contains(@class, "_cardHeader")]');
  readonly defaultWorkOrderCountField = this.page.getByRole('combobox').getByLabel("Jobs per page:");
  readonly orderDetailsText = this.page.locator('h6:has-text("Order Details")');
  readonly repairOrderText = this.page.locator('//*[contains(text(), "Repair Order:")]');
  readonly orderDetailsFormCloseButton = this.page.locator('//h6[contains(text(),"Repair Order:")]//..//following-sibling::div');
  readonly roNumbersTableView = this.page.locator('[class*="MuiTableBody-root"] tr td:nth-child(3)');
  readonly editDetailsButton = this.page.locator('//p[normalize-space(text())="EDIT DETAILS"]');
  readonly closedWorkOrderButton = this.page.locator('[data-testid="close-workorder-button"]');
  readonly alertMessageText = this.page.locator('[class*="MuiAlert-message"]');
  readonly addFavoriteButton = this.page.locator('p:has-text("ADD FAVORITE")');
  readonly addFormulaButton = this.page.locator('p:has-text("ADD FORMULA")');
  //sidebar
  readonly dashboardSidebarItem = this.page.locator('span.gcp-sidebar-item[aria-label="Dashboard"]');
  //mobile responsiveness
  readonly moreButton = this.page.locator('span.gcp-sidebar-item--title:has-text("More")');
  readonly backToDashboardButton = this.page.locator('[aria-label="Back to Dashboard"]');
  //dialog box
  readonly editDrawerDialogBox = this.page.locator('div[role="dialog"]').filter({ hasText: 'Review & Merge ROs' });

  async clickLogoutButton() {
    if (!(await this.loginPage.isLoginSuccessful())) {
      throw new Error("User is not logged in.");
    }
    await this.userMenuButton.click();
    await this.logoutMenuItem.waitFor();
    await this.logoutMenuItem.click();
  }

  async validateLoggedInUserDetails(expectedFullName: string) {
    const displayedFullName = (await this.loggedInUsernameText.innerText()).trim();
    if (displayedFullName !== expectedFullName.trim()) {
      throw new Error(`Expected full name "${expectedFullName}", but found "${displayedFullName}"`);
    }

    const expectedInitials = displayedFullName.split(' ').map(name => name[0]).join('').toUpperCase();
    const displayedInitials = (await this.loggedInUserInitialsText.innerText()).trim();
    if (!displayedInitials) {
      throw new Error('Could not retrieve logged in user initials text');
    }
    if (displayedInitials !== expectedInitials) {
      throw new Error(`Expected initials "${expectedInitials}", but found "${displayedInitials}"`);
    }
  }

  async validateJobHeaderTabsCountAndText() {
    const expectedHeaders = ['My Jobs', 'Other Jobs', 'Closed Jobs'];
    const headerElements = this.workOrderHeader;
    const actualCount = await headerElements.count();

    if (actualCount !== expectedHeaders.length) {
      throw new Error(`Expected headers "${expectedHeaders.length}", but found "${actualCount}"`);
    }

    for (let i = 0; i < actualCount; i++) {
      const headerText = await headerElements.nth(i).innerText();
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

  async clickOnClosedJobsButton() {
    await this.closedJobsButton.waitFor();
    await this.closedJobsButton.click();
  }

  async validateViewJobsButtonDisplayed() {
    await this.workOrderListTableView.waitFor();
    const rows = this.workOrderListTableView;
    const rowCount = await rows.count();
    for (let i = 0; i < rowCount; i++) {
      const viewJobButton = rows.nth(i).locator(this.viewJobButton);
      await expect(viewJobButton, `Row ${i + 1}: View job button not found or not visible`).toBeVisible();
    }
  }

  async clickOnMyJobsButton() {
    await this.myJobsButton.waitFor();
    await this.myJobsButton.click();
  }

  async clickOnOtherJobsButton() {
    await this.otherJobsButton.waitFor();
    await this.otherJobsButton.click();
  }

  async validateOrderExistsInCards(roNumber: string) {
    const expectedOtherFields = ['Car Details', 'Color Code', 'Delivery', 'Paint Hrs.'];
    await this.workOrderListCardView.first().waitFor();
    const cards = await this.workOrderListCardView.all();
    for (const card of cards) {
      const text = await card.locator('h6').textContent();
      if (text && text.includes('RO #' + roNumber)) {
        const actualOtherFields = await card.locator('[class*="_cardHeader"]').allTextContents();
        expect(actualOtherFields).toEqual(expectedOtherFields);
        break;
      } else {
        throw new Error("RO #" + roNumber + "not found");
      }
    }
  }

  async validatePaintHrsAndDeliveryDateInDashboardPage() {
    const paintHrsText = await this.paintHrsText.innerText();
    const paintHrs = Number(paintHrsText?.trim());

    if (isNaN(paintHrs) || paintHrs < 1 || paintHrs > 20) {
      throw new Error(`Paint Hrs value "${paintHrsText}" is not valid (should be 1-20).`);
    }
    const deliveryDateText = await this.deliveryDateText.innerText();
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

  async assertOrderDetailsText(expectedText: string) {
    await this.orderDetailsText.waitFor();
    const orderDetailsText = await this.orderDetailsText.innerText();
    const orderDetailsTextClean = orderDetailsText?.trim();
    if (!orderDetailsTextClean?.startsWith(expectedText)) {
      throw new Error(`Text should start with "${expectedText}" but found "${orderDetailsTextClean}"`);
    }
  }

  async isWorkOrderWithRONumberPresentInTableView(roNumber: string): Promise<boolean> {
    await this.page.waitForTimeout(1000);
    const rowCount = await this.roNumbersTableView.count();

    for (let i = 0; i < rowCount; i++) {
      const roNumberText = await this.roNumbersTableView.nth(i).innerText();
      if ((roNumberText ?? '').trim().toLowerCase() === roNumber.trim().toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  async isWorkOrderWithRONumberPresentInCardView(roNumber: string): Promise<boolean> {
    await this.roNumberCardView.first().waitFor();
    const cardLocator = this.roNumberCardView;
    const cardCount = await cardLocator.count();
    const targetRONumber = roNumber.trim();

    for (let i = 0; i < cardCount; i++) {
      let roNumberText = await this.roNumberCardView.nth(i).innerText();

      const match = (roNumberText ?? '').match(/\d+/);
      const extractedDigits = match ? match[0] : "";

      if (extractedDigits === targetRONumber) {
        return true;
      }
    }
    return false;
  }

  getDashboardButton(button: string) {
    return this.page.locator(`span.gcp-sidebar-item--title:has-text("${button}")`);
  }

  async clickMoreButton() {
    await this.moreButton.click();
  }

  async clickOnClosedWorkOrderButton() {
    await this.closedWorkOrderButton.click();
    await this.page.waitForTimeout(2000);
  }

  async clickOnOrderDetailsFormCloseButton() {
    await this.orderDetailsFormCloseButton.click();
  }

  async clickOnBackToDashboardButton() {
    await this.backToDashboardButton.waitFor();
    await this.backToDashboardButton.click();
  }

  async verifyAlertMessage(message: string) {
    await this.alertMessageText.waitFor();
    const alertText = await this.alertMessageText.innerText();
    expect((alertText ?? '').trim()).toBe(message);
    await this.editDrawerDialogBox.waitFor({ state: 'hidden', timeout: 30000 });
  }

  async getFirstCardRoNumber(): Promise<string> {
    await this.page.waitForTimeout(2000);
    const [roLabel, roValue] = await this.workOrderListCardView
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
    const roTexts = await this.workOrderListCardView.locator("h6");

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

  private cardByRo(ro: string) {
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

    // Paint hours and delivery date aren't showing on cards currently so commenting code out
    /* const ymd = expected.deliveryDateTime.slice(0, 10); // YYYY-MM-DD
    const [Y, M, D] = ymd.split('-');
    const m = Number(M);
    const d = Number(D);
    const yy = Y.slice(-2);

    const expectedDeliveryDate = new RegExp(`0?${m}\\/0?${d}\\/(?:${yy}|${Y})`);
    await expect.soft(card).toContainText(expectedDeliveryDate);

    const paint = String(expected.paintHours).trim();
    const expectedPaintHours = new RegExp(`${paint}(?:\\.0+)?\\s*`);
    await expect.soft(card).toContainText(expectedPaintHours); */
  }

  async assertOnlyOneWorkOrderCardForRO(ro: string): Promise<void> {
    await expect(this.cardByRo(ro), `Expected exactly 1 work order card for RO ${ro}`).toHaveCount(1);
  }
}