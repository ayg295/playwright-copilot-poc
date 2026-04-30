import { expect, Locator, Page } from "@playwright/test";


export default class BatchActualsPage {

  constructor(private readonly page: Page) { }

  readonly actualsField = this.page.getByRole('textbox', { name: /Enter amount in g/i });
  readonly unitOfMeasure = this.page.getByTestId('uom-outlined-input');
  readonly selectApplicationBooth = this.page.getByTestId('application-booth-outlined-input');
  readonly recordActualsHeading = this.page.locator('.MuiTypography-root', { hasText: /Record Actuals/i }).first();
  readonly saveButton = this.page.getByRole('button', { name: /Save/i });

  /** Returns the locator for the actual total cell. */
  get actualTotalLocator(): Locator {
    return this.page.getByRole('cell', { name: /Actual Total/i });
  }

  /** Returns the locator for the actual amount field. */
  get actualAmountField(): Locator {
    return this.page.getByRole('generic', { name: /Actual Amount/i });
  }

  /** Parses a numeric value from a string, removing any non-numeric characters. */
  private parseNumericValue(rawText: string): number {
    const normalized = rawText.replace(/[^0-9.-]/g, '');
    const val = Number.parseFloat(normalized);
    return isNaN(val) ? 0 : val;
  }

  /** Returns the numeric value of the actual total. */
  async getActualTotalNumericValue(): Promise<number> {
    const totalText = await this.actualTotalLocator.innerText();
    return this.parseNumericValue(totalText);
  }

  /** Verifies that the actual total matches the sum of entered actual amounts. */
  async verifyActualTotalIncludesEnteredActuals(): Promise<void> {
    let enteredActualsSum = 0;
    const allFields = await this.actualsField.all();
    for (const field of allFields) {
      const fieldValue = (await field.inputValue()).trim();
      if (!fieldValue) continue;
      enteredActualsSum += this.parseNumericValue(fieldValue);
    }

    await this.saveButton.click();

    await expect.poll(
      async () => {
        const totalText = await this.actualTotalLocator.innerText();
        return this.parseNumericValue(totalText);
      }
    ).toBeCloseTo(enteredActualsSum, 2);
  }
}