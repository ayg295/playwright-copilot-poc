import { APIRequestContext } from "@playwright/test";
import ApiHelper from "../../../support/commands/apiHelper";

export default class GenericApiPage {

    constructor(private request: APIRequestContext, private apiHelper: ApiHelper) {

    }

}
