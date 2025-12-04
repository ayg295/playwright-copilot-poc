// Import all the Pages here
import { Page } from "playwright";

import ActionHelper from "./actionHelper";
import AssertHelper from "./assertHelper";
import ApiHelperPage from "./apiHelper";
import TokenPage from "../pageObject/apiPage/tokenApiPage";
import GeneralApiPage from "../pageObject/apiPage/genericApiPage";
import SearchPage from "../pageObject/uiPage/searchPage";
import SharedPage from "../pageObject/uiPage/sharedPage";
import FavoritesPage from "../pageObject/uiPage/favoritesPage";
import SettingsPage from "../pageObject/uiPage/settingsPage";
import Formuladb from "../pageObject/db/formuladbPage";
import Paneldb from "../pageObject/db/paneldbPage";
import CreateBatchPage from "../pageObject/uiPage/batchPage";
import LoginPage from "../pageObject/uiPage/loginPage";
import DashboardPage from "../pageObject/uiPage/dashboardPage";
import SearchPageOld from "../../archive/searchPageOld";
import NewJobDrawerPage from "../pageObject/uiPage/newJobDrawerPage";
import EditJobDrawerPage from "../pageObject/uiPage/editJobDrawerPage";
import OrderManagementApiPage from "../pageObject/apiPage/orderManagementApiPage";
import JobDrawerBasePage from "../pageObject/uiPage/jobDrawerBasePage";
import ClosedWorkOrderPage from "../pageObject/uiPage/closedWorkOrderPage";
//import AccessibilityHelper from "../../wrapper/accessibilityHelper";


//Helper Class
let actionHelper: ActionHelper;
let assertHelper: AssertHelper;
//let axePage: AccessibilityHelper;

//  UI
let loginPage: LoginPage;
let searchPage: SearchPage;
let createBatchPage: CreateBatchPage;
let sharedPage: SharedPage;
let favoritesPage: FavoritesPage;
let settingsPage: SettingsPage;
let searchPageOld: SearchPageOld;
let dashboardPage: DashboardPage;
let newJobDrawerPage: NewJobDrawerPage;
let editJobDrawerPage: EditJobDrawerPage;
let jobDrawerBasePage: JobDrawerBasePage;
let closedWorkOrderPage: ClosedWorkOrderPage;


// API
let genApiPage: GeneralApiPage;
let tokenPage: TokenPage;
let apiHelper: ApiHelperPage;
let orderManagementApiPage: OrderManagementApiPage;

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
    sharedPage = new SharedPage(page)
    favoritesPage = new FavoritesPage(page)
    settingsPage = new SettingsPage(page)
    searchPageOld = new SearchPageOld(page)
    dashboardPage = new DashboardPage(page)
    newJobDrawerPage = new NewJobDrawerPage(page)
    editJobDrawerPage = new EditJobDrawerPage(page)
    jobDrawerBasePage = new JobDrawerBasePage(page)
    closedWorkOrderPage = new ClosedWorkOrderPage(page)
    //axePage = new AccessibilityHelper(page)

    // API Pages //
    genApiPage = new GeneralApiPage();
    tokenPage = new TokenPage();
    apiHelper = new ApiHelperPage();
    orderManagementApiPage = new OrderManagementApiPage();

    // DB//
    formuladb = new Formuladb()
    paneldb = new Paneldb()

};

export {
    loginPage,
    assertHelper,
    actionHelper,
    apiHelper,
    //axePage,
    formuladb,
    paneldb,
    genApiPage,
    orderManagementApiPage,
    tokenPage,
    searchPage,
    createBatchPage,
    sharedPage,
    favoritesPage,
    settingsPage,
    searchPageOld,
    dashboardPage,
    newJobDrawerPage,
    editJobDrawerPage,
    jobDrawerBasePage,
    closedWorkOrderPage,
};
