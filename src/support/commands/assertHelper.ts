import { expect, Page } from "@playwright/test";
import chalk from "chalk";
import { actionHelper } from "./getPages";

export default class AssertPage {

    constructor(private page: Page) { }

    // To check Page Tile 
    async toHaveTitle(title: string | RegExp) {
        await expect(this.page).toHaveTitle(title)
    }

    // To verify text/message/warning based on Locator 
    async verifyText(selector: string | RegExp, expectedText: string, index: number = 0) {
        const element = await actionHelper.getElement(selector, index);
        await this.page.waitForTimeout(1500)
        const actualText = await element.textContent({ timeout: 5000 });
        if (actualText?.trim() !== expectedText) {
            throw new Error(`Text verification failed: expected "${expectedText}", but got "${actualText?.trim()}"`);
        }
    }

    // To verify text/message/warning based on Locator 
    async veryTextByTestId(selector: string | RegExp, expectedText: string, index: number = 0) {
        const element = this.page.getByTestId(selector).nth(index)
        await this.page.waitForTimeout(1500)
        const actualText = await element.textContent({ timeout: 5000 });
        if (actualText?.trim() !== expectedText) {
            throw new Error(`Text verification failed: expected "${expectedText}", but got "${actualText?.trim()}"`);
        }
    }

    // To check Page Tile contains String
    async toContainTitle(title: string) {
        const pageTitle = await this.page.title();
        expect(pageTitle).toContain(title);
        // or 
        // expect(this.page.title).toContain(title)
    }

    // To check URL exact match
    async toHaveURL(url: string | RegExp) {
        await expect(this.page).toHaveURL(url);
    }

    // To get current URL
    async getUrl() {
        return this.page.url()
    }
    // To check URL contains
    async toContainURL(url: string | RegExp) {
        expect(this.page.url()).toContain(url);
    }

    // To check URL contains and return boolean
    async getContainURL(url: string) {
        return (this.page.url()).includes(url)
    }

    // To check contains by Role locator
    async toContainByRole(role, textboxName: string | RegExp, text: string, index = 0) {
        const element = this.page.getByRole(role, { name: textboxName })
        await this.page.waitForTimeout(1500)
        await expect(element.nth(index)).toContainText(text);
        //  }
    }

        // To check contains by locator
    async toContainByLocator(selector, textboxName: string, index = 0) {
        const element = this.page.locator(selector).nth(index);
        await this.page.waitForTimeout(1500);
        await expect(element).toContainText(textboxName);
        //  }
    }

    async checkColumns(datatable) {
        await actionHelper.waitforLoadPage()
        const data = datatable.hashes();
        for (let i = 0; i < data.length; i++) {
            const column = await actionHelper.getTextByRole('columnheader', `${data[i]["Header"]}`)
            expect(column).toBe(data[i]["Header"]);
            console.log(chalk.green(`${column} Header is Available`))
        }
        //data-field example
        // | colorHexCode  |
        // | colorCode     |
        // | chipNumber    |
        // | formulaName   |
        // | Color Name    |
        // | formulaNumber |
        // | manufacturers |
        // | Published By  |
        // | creationDate  |
        // | product       |
    }

    // To check element visible true or false using Locator
    async isVisible(locator: string, index = 0, timeout = 30000) {
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: timeout });
    }

    // To check element visible true or false using Locator
    async isEnabled(locator: string) {
        const element = this.page.locator(locator);
        await this.page.waitForTimeout(1500)
        return await element.isEnabled({ timeout: 5000 });
    }

    // To check element visible true or false using text
    async isVisibleByText(locator: string | RegExp) {
        const element = this.page.getByText(locator);
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: 5000 });
    }

    // To check element visible true or false using Role
    async isEnabledByRole(role, locator: string | RegExp, index = 0) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500)
        return await element.isEnabled({ timeout: 5000 });
    }

    // To check element visible true or false using Role
    async isVisibleByRole(role, locator: string | RegExp, index = 0, timeout = 10000) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: timeout });
    }

    // To check element visible true or false using Placeholder
    async isVisibleByPlaceholder(locator: string | RegExp, index = 0, timeout = 10000) {
        const element = this.page.getByPlaceholder(locator).nth(index);;
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: timeout });
    }

    // To check element visible true or false using Label
    async isVisibleByLabel(locator: string | RegExp, index = 0) {
        const element = this.page.getByLabel(locator).nth(index);;
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: 5000 });
    }

    // To check element visible true or false using Label
    async isVisibleByTestId(locator: string | RegExp, index = 0) {
        const element = this.page.getByTestId(locator).nth(index);
        await this.page.waitForTimeout(1500)
        return await element.isVisible({ timeout: 5000 });
    }

    // To check element visible true using Locator
    async toBeVisible(locator: string, index = 0, timeout = 10000) {
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        await expect(element).toBeVisible({ timeout: timeout })
    }

    // To check element visible true using Text
    async toBeVisibleByText(locator: string | RegExp, index = 0, timeout = 10000) {
        const element = this.page.getByText(locator).nth(index);;
        await this.page.waitForTimeout(1500)
        await expect(element).toBeVisible({ timeout: timeout });
    }

    // To check element visible true using TestId
    async toBeVisibleByTestId(locator: string, index = 0) {
        const element = this.page.getByTestId(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isVisible = await element.isVisible({ timeout: 15000 });
        if (!isVisible) {
            throw new Error(`Element with TestId "${locator}" is not visible.`);
        }
    }
    // To check element visible true using Role
    async toBeVisibleByRole(role, locator: string | RegExp, index = 0) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500);
        const isVisible = await element.isVisible({ timeout: 5000 });
        if (!isVisible) {
            throw new Error(`Element with role "${role}" and locator "${locator}" is not visible.`);
        }
    }

    // To check element not visible exists using Role
    async notToBeVisibleByRole(role, locator: string | RegExp, index = 0) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500)
        const isVisible = await element.isVisible({ timeout: 5000 });
        if (isVisible) {
            throw new Error(`Element with role "${role}" and locator "${locator}" is visible, but it should not be.`);
        }
    }

    // To check element not visible  exists using locator
    async notToBeVisible(locator: string, index = 0) {
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isVisible = await element.isVisible({ timeout: 5000 });
        if (isVisible) {
            throw new Error(`Element with locator "${locator}" is visible, but it should not be.`);
        }
    }
    // To check element not visible  exists using TestId
    async notToBeVisibleByTestId(locator: string, index = 0) {
        const element = this.page.getByTestId(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isVisible = await element.isVisible({ timeout: 5000 });
        if (isVisible) {
            throw new Error(`Element with TestId "${locator}" is visible, but it should not be.`);
        }
    }

    // To check element is disabled using Locator
    async toBeDisabled(locator: string, index = 0) {
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isDisabled = await element.isDisabled({ timeout: 5000 });
        if (!isDisabled) {
            throw new Error(`Element with locator "${locator}" is not disabled.`);
        }
    }
    // To check element is disabled using TestId
    async toBeDisabledByTestId(locator: string, index = 0) {
        const element = this.page.getByTestId(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isDisabled = await element.isDisabled({ timeout: 5000 });
        if (!isDisabled) {
            throw new Error(`Element with TestId "${locator}" is not disabled.`);
        }
    }
    // To check element is disabled using Role
    async toBeDisabledByRole(role, locator: string | RegExp, index = 0) {
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500)
        const isDisabled = await element.isDisabled({ timeout: 5000 });
        if (!isDisabled) {
            throw new Error(`Element with role "${role}" and locator "${locator}" is not disabled.`);
        }
    }

    // To check element is checked using Locator
    async toBeChecked(locator: string, index = 0) {
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        const isChecked = await element.isChecked({ timeout: 5000 });
        if (!isChecked) {
            throw new Error(`Element with locator "${locator}" is not checked.`);
        }
    }


    async toHaveText(locator: string, expText: string, index = 0, timeout = 5000) {
        await actionHelper.waitforLoadPage()
        const element = this.page.locator(locator).nth(index);
        await this.page.waitForTimeout(1500)
        await expect(element).toHaveText(expText, { timeout: timeout })
        console.log(chalk.green(await element.textContent()))
    }

    async toHaveTextByTestId(locator: string, expText: string, index = 0, timeout = 10000) {
        await actionHelper.waitforLoadPage()
        const element = this.page.getByTestId(locator).nth(index);
        await this.page.waitForTimeout(1500)
        await expect(element).toHaveText(expText, {timeout: timeout})
        console.log(chalk.green(await element.textContent()))
    }

    async toHaveTextByRole(role, locator: string | RegExp, expText: string, index = 0) {
        await actionHelper.waitforLoadPage()
        const element = this.page.getByRole(role, { name: locator }).nth(index);
        await this.page.waitForTimeout(1500)
        await expect(element).toHaveText(expText)
        return await element.innerText()
    }

    async alertDialogHeading(role = 'heading', locator: string | RegExp, expText: string) {
        await actionHelper.waitforLoadPage()
        const text = await this.toHaveTextByRole(role, locator, expText)
        console.log(chalk.green(`${text}`))
    }

}