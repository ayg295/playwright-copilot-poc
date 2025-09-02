import { Given } from "@cucumber/cucumber";
import { loginPage } from "../../../support/commands/getPages";

Given('I login with {string} into mso', async function (username: string) {
    const userName = process.env[username];
    if (await loginPage.signedIn() === false) {
        await loginPage.msoLogin(userName);
    };
})

Given('I visit the mso home page', async function () {
    await loginPage.goToMsoHomePage();
});