import axios, { AxiosRequestConfig } from 'axios';
import { apiHelper, actionHelper } from '../../commands/getPages';
import { readJson, storeResponse, } from '../../commands/JsonHelper';
import { DataTable } from '@cucumber/cucumber';



export default class TokenPage {

    response: any;
    accessToken: any;


    async getToken(tokenFileName: string, propertyKey: string) {
        this.accessToken = await readJson(tokenFileName, propertyKey)
        return this.accessToken
    }

    async getTokenFromENV(envName: string | number) {
        this.accessToken = process.env[envName];
        return this.accessToken
    }

    async getRequestWithToken(method: any) {
        let dataPayload = JSON.stringify('');
        const config: AxiosRequestConfig = {
            method: method,
            url: apiHelper.endpoint,
            data: dataPayload,
            headers: { 'Authorization': `Bearer ${this.accessToken}`, }
        };
        //console.log(chalk.green("Hitting to: " + config.url)
        this.response = axios.request(config)
        return this.response
    }

    public async getRequestWithTokenAndHeader(method, parameter?: string, dataTable?: DataTable) {
        let data = JSON.stringify('');
        const datatable = dataTable.rowsHash() || {};
        //console.log(chalk.green(datatable)
        const config: AxiosRequestConfig = {
            method: method,
            url: apiHelper.endpoint + parameter,
            data: data,
            headers: { 'Authorization': `Bearer ${this.accessToken}`, ...datatable },
            validateStatus: (status) => status < 400,
        };
        //console.log(chalk.green("Hitting to: " + config.url)
        this.response = axios.request(config)
        return this.response
    }


    async requestWithToken(method: any, payload: string) {
        //let dataPayload = JSON.stringify(await readJson(payloadFile, payload))
        const config: AxiosRequestConfig = {
            method: method,
            url: apiHelper.endpoint,
            data: payload,
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this.accessToken}`, }
        };
        this.response = axios.request(config)
        return this.response
    }

    // Mostly for POST, PUT, PATCH calls. Pulls Json from data folder. This is for PMP specific and Header Merger
    public async requestWithTokenAndHeader(method: string, payload: any, parameter, dataTable?: DataTable) {
        const datatable = dataTable.rowsHash() || {};
        let defaultHeaders = { "Content-Type": "application/json", 'Authorization': `Bearer ${this.accessToken}`, }
        const headers = { ...defaultHeaders, ...datatable };
        const config: AxiosRequestConfig = {
            method: method,
            url: apiHelper.endpoint + parameter,
            data: payload,
            headers,
            validateStatus: (status) => status < 400,
        };
        this.response = axios.request(config)
        return this.response
    }
    public getResponse() {
        return this.response;
    }

}