import { type Locator, expect } from "@playwright/test";
import { Page } from "@playwright/test";
import { assertHelper, actionHelper } from "../basePage";
import PlaywrightWrapper from "../../wrapper/actionHelper";
import chalk from "chalk";
import { text } from "stream/consumers";

export default class CreateBatchPage {
  constructor(private page: Page) {}

  private Elements = {
    formulaSearch: "#«Rcqdahtrlb»", //id
    searchButton: "Search", //text
    searchButtonRole: "Search", //text
    formulaResultsGrid: "grid", //role
    compareCheckboxes: '[type="checkbox"][name="select_row"]', //locator
    compareButton: "Compare", //text
    recordasmixedButton: "record as mixed", //text
    mixabatchButton: "Mix a Batch", //text
    successMessage: "//p[normalize-space()='Completed Mix']",
    mixabatch: "MIX A BATCH", //Role
    mixbatchtext: '[class="MuiTypography-root MuiTypography-body1 mix-batch mui-fyswvn"]' //text
  };

  async getElements() {
    return this.Elements;
  }

  async goto() {
    await actionHelper.navigateTo(process.env.create_batch);
  }

  async selectrecordasmixed() {
    await actionHelper.clickByRole("button", this.Elements.recordasmixedButton);
  }

  async verifyCloseBatchMSG(msg: string) {
    await assertHelper.toHaveText(this.Elements.successMessage, msg);
  }

  async clickMixBatchByUFN(ufn) {
    await (await this.page.locator(`[data-id="${ufn}"]`))
      .getByRole("button", { name: this.Elements.mixabatch })
      .click();
  }
  async verifymixbatchtext(msg: string) {
    await assertHelper.toHaveText(this.Elements.mixbatchtext, msg);
  }
}
