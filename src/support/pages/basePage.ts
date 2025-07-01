// Import all the Pages here
import { Page } from "playwright";

import ActionHelper from "../wrapper/actionHelper";
import AssertHelper from "../wrapper/assertHelper";
import ApiHelperPage from "../wrapper/apiHelper";
import ZephyrToken from "../wrapper/zephyrHelper";
import TokenPage from "./apiPage/tokenApiPage";
import GeneralApiPage from "./apiPage/genericApiPage";
import LoginPage from "./uiPage/loginPage";
import SearchPage from "./uiPage/searchPage";
import SearchPageOld from "./uiPage/searchPageOld";

import Formuladb from "./db/formuladbPage";
import Paneldb from "./db/paneldbPage";
import CreateBatchPage from "./uiPage/batchPage";
//import AccessibilityHelper from "../../wrapper/accessibilityHelper";


//Helper Class
let actionHelper: ActionHelper;
let assertHelper: AssertHelper;
//let axePage: AccessibilityHelper;
let zephyrPage: ZephyrToken

//  UI
let loginPage: LoginPage;
let searchPage: SearchPage;
let createBatchPage: CreateBatchPage;
let searchPageOld: SearchPageOld;


// API
let genApiPage: GeneralApiPage;
let tokenPage: TokenPage;
let apiHelper: ApiHelperPage;

//DB
let formuladb: Formuladb;
let paneldb: Paneldb;


// Create PageObject on Fly. When Provided path of the pag. If we use this for all methods then we cannot use the declaration or definiation of the method. 
// Can be used for generic methods like Visit etc
export async function createPageObject(page: Page, pagePath: string) {
    //console.log(chalk.green("PagePath: " + `../pages/${pagePath}`)
    try {
        const { default: PageClass } = await import(`../pages/${pagePath}`)
        return new PageClass(page)
    }
    catch (error) {
        throw new Error(`Page object for "${pagePath}" not found:${error.message}`)
    }
}


export const setCurrPage = (page) => {
    // UI Pages //
    loginPage = new LoginPage(page)
    assertHelper = new AssertHelper(page)
    actionHelper = new ActionHelper(page)
    searchPage = new SearchPage(page)
    createBatchPage = new CreateBatchPage(page)
    searchPageOld = new SearchPageOld(page)
    //axePage = new AccessibilityHelper(page)

    // API Pages //
    genApiPage = new GeneralApiPage();
    tokenPage = new TokenPage();
    apiHelper = new ApiHelperPage()

    // DB//
    formuladb = new Formuladb()
    paneldb = new Paneldb()

    //Zephyr
    zephyrPage = new ZephyrToken(page)
};

export {
    loginPage,
    assertHelper,
    zephyrPage,
    actionHelper,
    apiHelper,
    //axePage,
    formuladb,
    paneldb,
    genApiPage,
    tokenPage,
    searchPage,
    createBatchPage,
    searchPageOld

};
