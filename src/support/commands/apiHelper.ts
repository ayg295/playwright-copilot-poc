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

    async getRequestPayload(file_name: string, payload: string) {
        return JSON.parse(JSON.stringify(await readJson(file_name, payload)))
    }

    // set the url and endpoint
    public setEndpoint(url: string) {
        this.endpoint = url;
        return this.endpoint;
    }

    // add parameter at the end of the url for get calls. Used for GET and Delete or such methods
    //example https://{{env}}-pmp-data-service.np-mosaic-aks.shwaks.com/IndexQualities/{{quality}}
    async getRequest(method: string, parameter?: string, params?: Record<string, any>) {
        let data = JSON.stringify('');
        const config: AxiosRequestConfig = {
            method: method,
            url: this.endpoint + (parameter || ''),
            data: data,
            headers: {},
            params: params, // <-- Add this line to support query parameters
            validateStatus: (status: number) => status < 500,
        };
        console.log(chalk.green("Hitting to: " + config.url + (params ? ` with params: ${JSON.stringify(params)}` : '')))
        this.response = await axios.request(config);
        return this.response;
    }

    async getRequestWithHeader(method: any, parameter?: string, params?: Record<string, any>, data_table?: DataTable) {
        let data = JSON.stringify('');
        const datatable = data_table.rowsHash() || {};
        //console.log(chalk.green(datatable)
        const config: AxiosRequestConfig = {
            method: method,
            url: this.endpoint + parameter,
            data: data,
            params: params,
            headers: datatable,
            validateStatus: (status: number) => status < 500,
        };
        console.log(chalk.green("Hitting to: " + config.url))
        this.response = await axios.request(config);
        return this.response;
    }

    // Mostly for POST, PUT, PATCH calls
    async postRequest(method: string, data: any, parameter = '', url?: string) {
        // Configuration for the HTTP request
        let config = {
            method: method, // HTTP method (e.g., POST, PUT, PATCH)
            url: url ? url : this.endpoint + parameter, // Use provided URL or fallback to this.endpoint
            data: data, // Payload for the request
            headers: { 'Content-Type': 'application/json' }, // Default headers for JSON requests
            validateStatus: (status: number) => status < 400, // Acceptable status codes (<400)
        };
        // Perform the HTTP request and store the response
        this.response = await axios.request(config);
        // Return the response object
        return this.response;
    }

    // Mostly for POST, PUT, PATCH calls with header
    async postRequestWithHeaderAndParameter(method: string, payload: any, parameter?: string, data_table?: DataTable) {
        const datatable = data_table.rowsHash() || {};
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
    async saveResponse(property: any, file_name: any) {
        const response = this.getResponse();
        await storeResponse(property, file_name, response.data); // Save the response to a file
        return response
    }

    // To validate response like below 
    async validateResponse(data_table: DataTable) {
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
        const expectedData = data_table.hashes();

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
    async validateDatasets(data_sets: any[], required_properties: string[]): Promise<void> {
        data_sets.forEach((dataset, index) => {
            required_properties.forEach((property) => {
                if (!dataset.hasOwnProperty(property)) {
                    throw new Error(`Dataset at index ${index} is missing required property: ${property}`);
                }
            });
        });
    }

    async genericResponseValidation(check_response: string, data: {}) {
        if (check_response === 'false') {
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
    async getTokenDetailsEnv(data_table: DataTable) {
        //client_id, client_secret,grant_type,scope
        const data = data_table.hashes() || {}
        const clientId = process.env[data[0]['Key']];
        const clientSecret = process.env[data[1]['Key']];
        const grantType = process.env[data[2]['Key']];
        const scope = process.env[data[3]['Key']];
        return { clientId, clientSecret, grantType, scope }
    }

    async generateToken(data_table: DataTable, file_name: any) {
        const { clientId, clientSecret, grantType, scope } = await this.getTokenDetailsEnv(data_table)
        try {
            const data = new URLSearchParams();
            data.append('client_id', clientId); // Replace with your actual client_id
            data.append('client_secret', clientSecret); // Replace with your actual client_secret (if required)
            data.append('grant_type', grantType); // Can be "authorization_code", "password", etc.
            data.append('scope', scope);  // Add required scopes
            const response = axios.post(this.endpoint, data.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            this.accessToken = (await response).data.access_token;
            await storeResponse('token', file_name, this.accessToken); // Save the token to a file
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
