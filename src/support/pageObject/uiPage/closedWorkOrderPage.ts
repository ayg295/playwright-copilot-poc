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
  }

  async assertOrderDetailsFields(){
    const isOrderDetailsVisible = await assertHelper.isVisible(this.Elements.orderDetailsText);
    const isVehicleVisible = await assertHelper.isVisible(this.Elements.vehicleText);
    const isColorCodeVisible = await assertHelper.isVisible(this.Elements.colorCodeText);
    const isVinVisible = await assertHelper.isVisible(this.Elements.vinText);
    const isPainterVisible = await assertHelper.isVisible(this.Elements.painterText);
    const isDeliveryVisible = await assertHelper.isVisible(this.Elements.deliveryText);
    const isPaintHoursVisible = await assertHelper.isVisible(this.Elements.paintHoursText);
    expect(isOrderDetailsVisible).toBeTruthy();
    expect(isVehicleVisible).toBeTruthy();
    expect(isColorCodeVisible).toBeTruthy();
    expect(isVinVisible).toBeTruthy();
    expect(isPainterVisible).toBeTruthy();
    expect(isDeliveryVisible).toBeTruthy();
    expect(isPaintHoursVisible).toBeTruthy();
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
}