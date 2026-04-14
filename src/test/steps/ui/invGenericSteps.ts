import { When } from "../../../support/utils/fixtures";

When('I select {string} as my organization', async function({ invHomePage }, orgName: string) {
    await invHomePage.selectOrgFromHomePage(orgName);
});