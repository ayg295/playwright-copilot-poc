import { expect, Locator, Page } from "@playwright/test";


export default class MixBatchPage {

  constructor(private page: Page) { }

    readonly actualsField = this.page.getByRole('textbox', { name: /Enter amount in g/i });
    readonly unitOfMeasure = this.page.getByTestId('uom-outlined-input');
    readonly selectApplicationBooth = this.page.getByTestId('application-booth-outlined-input');
    readonly recordActualsHeading = this.page.locator('.MuiTypography-root', { hasText: /Record Actuals/i }).first();



    getActualTotal(){
      return this.page.getByRole('cell', { name: /Actual Total/i });
    }

    getActualAmountField(): Locator {
      return this.page.getByRole('generic', { name: /Actual Amount/i });
    }

    private parseNumericValue(rawText: string): number {
      const normalized = rawText.replace(/,/g, '').replace(/[^0-9.-]/g, '');
      return Number.parseFloat(normalized);
    }

    async getActualTotalNumericValue(): Promise<number> {
      const totalText = await this.getActualTotal().innerText();
      return this.parseNumericValue(totalText);
    }

    async verifyActualTotalIncludesEnteredActuals(): Promise<void> {
      let enteredActualsSum = 0;
      const actualsCount = await this.actualsField.count();
      for (let index = 0; index < actualsCount; index++) {
        const fieldValue = (await this.actualsField.nth(index).inputValue()).trim();
        if (!fieldValue) {
          continue;
        }
        enteredActualsSum += this.parseNumericValue(fieldValue);
      }

      const expectedTotal = enteredActualsSum;

      await expect
        .poll(async () => await this.getActualTotalNumericValue())
        .toBeCloseTo(expectedTotal, 2);
    }


}