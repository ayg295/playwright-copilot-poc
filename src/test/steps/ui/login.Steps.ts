import { Given } from "@cucumber/cucumber";
import { loginPage } from "../../../support/commands/getPages";

Given('I login with {string} into mso', async function (username: string) {
    const user_name = process.env[username];
    await loginPage.goToMsoLoginPage();
    if (await loginPage.signedIn() === false) {
        await loginPage.msoLogin(user_name)
    };
})

Given('I visit the mso home page', async function () {
    await loginPage.goToMsoHomePage();
});