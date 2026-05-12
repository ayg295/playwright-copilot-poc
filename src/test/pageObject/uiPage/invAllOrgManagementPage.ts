import { expect, Page } from "@playwright/test";
import fs from 'fs/promises';

export default class InvAllOrgManagementPage {

    readonly addUserHeading = this.page.getByRole("heading", { name: /Add User to/i });
    readonly exportUsersButton = this.page.getByTestId('exportUsersCsvButton');
    readonly userEmails = this.page.getByText('Email:').locator('xpath=following-sibling::p');

    constructor(private page: Page) {
    
    }


    disabledUserFieldMessage(){
        return this.page.getByText("Each user controls their own display name in their user profile; it cannot be edited in this application.");
    }

    async filterData(filterName: string,filterValue: string){
        await this.page.locator('li').filter({ hasText: filterName }).click();
        await this.page.locator('li').filter({ hasText: filterValue }).click();
        await this.page.locator(".MuiChip-label").filter({ hasText: filterValue }).waitFor(); 
    }


}