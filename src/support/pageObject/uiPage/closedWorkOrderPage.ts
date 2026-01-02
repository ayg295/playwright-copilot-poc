import { Page, expect } from "@playwright/test";
import { actionHelper, assertHelper } from "../../commands/getPages";

export default class ClosedWorkOrderPage {
  page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private Elements = {
    //text
    orderDetailsText: 'h6:has-text("Order Details")',
    repairOrderText: 'h6:has(span:has-text("Repair Order:"))',
    vehicleText: 'span:has-text("Vehicle")',
    colorCodeText: 'span:has-text("Color Code")',
    vinText: 'span:has-text("VIN (last 10)")',
    painterText: 'span:has-text("Painter")',
    deliveryText: 'span:has-text("Delivery")',
    paintHoursText: 'span:has-text("Paint Hours")',
    //button
    reOpenJobsButton: 'button[data-testid="reopen-workorder-button"]',
    workOrderBackButton: '[class*="WorkOrderTabs_backButton"]',
  }

  async assertOrderDetailsFields(){
    await actionHelper.customWait(1);
    const orderDetailsHeader = await actionHelper.getInnerTextByText('Order Details');
    const vehicleHeader = await actionHelper.getInnerTextByText('Vehicle');
    const colorCodeHeader = await actionHelper.getInnerTextByText('Color Code');
    const vinHeader = await actionHelper.getInnerTextByText('VIN (last 10)');
    const deliveryHeader = await actionHelper.getInnerTextByText('Delivery');
    const paintHoursHeader = await actionHelper.getInnerTextByText('Paint Hours');
    const painterHeader = await this.page.getByText('Painter', { exact: true });
    expect(orderDetailsHeader).toBe('Order Details');
    expect(vehicleHeader).toBe('Vehicle');
    expect(colorCodeHeader).toBe('Color Code');
    expect(vinHeader).toBe('VIN (last 10)');
    expect(deliveryHeader).toBe('Delivery');
    expect(paintHoursHeader).toBe('Paint Hours');
    await expect(painterHeader).toBeVisible();
  }

  async assertReOpenJobsButton() {
    try {
      const button = await actionHelper.getByLocator(this.Elements.reOpenJobsButton);
      if (!this.page.isClosed()) {
        await button.scrollIntoViewIfNeeded();
      }
    } catch (e) {
      console.log('Ignored error in scrolling: ', e instanceof Error ? e.message : String(e));
    }
    const isReOpenJobsVisible = await assertHelper.isVisible(this.Elements.reOpenJobsButton);
    expect(isReOpenJobsVisible).toBeTruthy();
  }

  async clickOnWorkOrderBackButton(){
    await actionHelper.waitForSelector(this.Elements.workOrderBackButton);
    await actionHelper.clickByLocator(this.Elements.workOrderBackButton);
  }

  async clickOnReOpenJobsButton(){
    await actionHelper.waitForSelector(this.Elements.reOpenJobsButton);
    await actionHelper.clickByLocator(this.Elements.reOpenJobsButton);
  }
}