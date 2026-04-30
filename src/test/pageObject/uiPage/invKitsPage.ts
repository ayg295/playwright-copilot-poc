import { Page } from "@playwright/test";

export default class InvKitsPage {

    readonly selectKit = this.page.getByRole('checkbox').first();
   
    constructor(private readonly page: Page) {
    }
}

    