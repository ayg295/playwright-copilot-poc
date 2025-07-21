import { DataTable } from "@cucumber/cucumber";
import { readJson, storeResponse } from "./JsonHelper";
import axios, { AxiosRequestConfig } from "axios";
import chalk from "chalk";

const { expect } = require('chai');

export default class ApiHelperPage {
    endpoint: string;
    response: any;
    accessToken: any;

    constructor() { }

    async getRequestPayload(fileName: string, payload: string) {
        return JSON.parse(JSON.stringify(await readJson(fileName, payload)))
    }

    // set the url and endpoint
    public setEndpoint(url: string) {
        this.endpoint = url;
        return this.endpoint;
    }

    // add parameter at the end of the url for get calls. Used for GET and Delete or such methods
    //example https://{{env}}-pmp-data-service.np-mosaic-aks.shwaks.com/IndexQualities/{{quality}}
    async getRequest(method: string, parameter?: string) {
        let data = JSON.stringify('');
        const config: AxiosRequestConfig = {
            method: method,
            url: this.endpoint + parameter,
            data: data,
            headers: {},
            validateStatus: (status: number) => status < 500,
        };
        console.log(chalk.green("Hitting to: " + config.url))
        this.response = await axios.request(config);
        return this.response;
    }

    async getRequestWithHeader(method: any, parameter?: string, dataTable?: DataTable) {
        let data = JSON.stringify('');
        const datatable = dataTable.rowsHash() || {};
        //console.log(chalk.green(datatable)
        const config: AxiosRequestConfig = {
            method: method,
            url: this.endpoint + parameter,
            data: data,
            headers: datatable,
            validateStatus: (status: number) => status < 500,
        };
        console.log(chalk.green("Hitting to: " + config.url))
        this.response = await axios.request(config);
        return this.response;
    }

    // Mostly for POST, PUT, PATCH calls
    async postRequest(method: string, data: any) {
        let config = {
            method: method,
            url: this.endpoint,
            data: data,
            headers: { 'Content-Type': 'application/json' },
            validateStatus: (status: number) => status < 400,
        };
        this.response = await axios.request(config);
        return this.response;
    }

    // Mostly for POST, PUT, PATCH calls with header
    async postRequestWithHeaderAndParameter(method: string, payload: any, parameter?: string, dataTable?: DataTable) {
        const datatable = dataTable.rowsHash() || {};
        const config: AxiosRequestConfig = {
            method: method,
            url: this.endpoint + parameter,
            data: payload,
            headers: { 'Content-Type': 'application/json', ...datatable },
            validateStatus: (status: number) => status < 600,
        };
        console.log(chalk.green("Hitting to: " + config.url))
        this.response = await axios.request(config);
        return this.response;
    }

    async requestDirectPayload(method: string, payload: any, parameter?: string, headers = { 'Content-Type': 'application/json' }) {
        let config = {
            method: method,
            url: this.endpoint + parameter,
            data: payload,
            headers: headers,
            validateStatus: (status: number) => status < 500,
        };
        this.response = axios.request(config)
        return this.response
    }

    // return the this.response from above GET and POST Methods
    public getResponse() {
        return this.response;
    }

    // Save the Response into JSON file when Key and File Name is provide (folder/FileName = pmp/pmpUserList)
    async saveResponse(property: any, fileName: any) {
        const response = this.getResponse();
        await storeResponse(property, fileName, response.data); // Save the response to a file
        return response
    }

    // To validate response like below 
    async validateResponse(datatable: DataTable) {
        const response = await this.getResponse();
        // Example: datatable
        // | field       | value                      |
        // | id          |                      41001 |
        // | description | F63IP DURASPAR IP 3.5 Test |
        // | code        | DIP Test                   |
        // {
        //     "id": 1032,
        //     "description": "B7 - Ultra 7000 [New]",
        //     "code": "B7"
        // }

        // Ensure response has data
        if (!response.data) {
            throw new Error('Response body is undefined!');
        }
        const responseBody = response.data;
        // Expected data table
        const expectedData = datatable.hashes();

        for (const { field, value } of expectedData) {
            // Convert both expected and actual values to strings
            const expectedValue = String(value);
            const actualValue = String(responseBody[field]);
            if (expectedValue !== actualValue) {
                throw new Error(`Mismatch for ${field}: Expected ${expectedValue}, got ${actualValue}`);
            }
            console.log(chalk.green(`${field} matches expected value: ${actualValue}`));
        }
    }

    // Utility function to validate datasets
    async validateDatasets(datasets: any[], requiredProperties: string[]): Promise<void> {
        datasets.forEach((dataset, index) => {
            requiredProperties.forEach((property) => {
                if (!dataset.hasOwnProperty(property)) {
                    throw new Error(`Dataset at index ${index} is missing required property: ${property}`);
                }
            });
        });
    }

    async genericResponseValidation(checkResponse: string, data: {}) {
        if (checkResponse === 'false') {
            // Assert that the response is neither null nor empty
            expect(data).to.not.be.null;
            // If response is an object or array, check for emptiness
            if (Array.isArray(data)) {
                expect(data).to.not.be.empty;
                console.log(chalk.green(`Response is an: Array ${JSON.stringify(data)}`))
            } else if (typeof data === 'object') {
                expect(Object.keys(data)).to.have.lengthOf.above(0);  // Checks that the object is not empty
                console.log(chalk.green(`Response is an: Object ${JSON.stringify(data)}`))
            } else if (typeof data === 'string') {
                expect(data).to.not.be.empty;
                console.log(chalk.green(`Response is an: String ${JSON.stringify(data)}`))
            } else {
                // For primitive types like numbers, ensure they are not undefined, null, or some other unwanted value
                expect(data).to.not.be.undefined;
                console.log(chalk.green(`Response is not empty ${JSON.stringify(data)}`))
            }
        } else {
            if (Array.isArray(data)) {
                expect(data).to.be.empty;
                console.log(chalk.green(`Response is empty`))
            } else if (typeof data === 'object') {
                expect(Object.keys(data)).to.have.lengthOf(0);  // Checks for empty object
                console.log(chalk.green(`Response is empty`))
            } else if (typeof data === 'string') {
                expect(data).to.be.empty;
                console.log(chalk.green(`Response is empty`))
            } else {
                // For primitive types like numbers, ensure they are not undefined, null, or some other unwanted value
                expect(data).to.be.undefined;
                console.log(chalk.green(`Response is Undefined`))
            }
        }
    }

    //get username and password from env file
    async getTokenDetailsENV(dataTable: DataTable) {
        //client_id, client_secret,grant_type,scope
        const data = dataTable.hashes() || {}
        const Client_id = process.env[data[0]['Key']];
        const Client_secret = process.env[data[1]['Key']];
        const Grant_type = process.env[data[2]['Key']];
        const Scope = process.env[data[3]['Key']];
        return { Client_id, Client_secret, Grant_type, Scope }
    }

    async generateToken(dataTable: DataTable, fileName: any) {
        const { Client_id, Client_secret, Grant_type, Scope } = await this.getTokenDetailsENV(dataTable)
        try {
            const data = new URLSearchParams();
            data.append('Client_id', Client_id); // Replace with your actual client_id
            data.append('client_secret', Client_secret); // Replace with your actual client_secret (if required)
            data.append('grant_type', Grant_type); // Can be "authorization_code", "password", etc.
            data.append('scope', Scope);  // Add required scopes
            const response = axios.post(this.endpoint, data.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            this.accessToken = (await response).data.access_token;
            await storeResponse('token', fileName, this.accessToken); // Save the token to a file
            return this.accessToken

        } catch (error) {
            // Handle errors
            if (error.response) {
                // Server returned an error (e.g., 401 Unauthorized)
               console.error(chalk.red('Error response:', error.response.data));
            } else if (error.request) {
                // No response received (e.g., network error)
               console.error(chalk.red('Error request:', error.request));
            } else {
                // Other errors (e.g., axios setup issue)
               console.error(chalk.red('Error:', error.message));
            }
        }
    }

}