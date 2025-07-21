import { Given, When, Then } from '@cucumber/cucumber';
import { apiHelper } from "../../../support/commands/getPages";
import { storeResponse } from '../../../support/commands/JsonHelper';
import chalk from 'chalk';

const { expect } = require('chai');

// This is used to set the url and parameter (if available)
Given('I set the {string} endpoint to {string}', async function (service: string, endpoint: string) {
    const url = process.env[service];
    const apiURL = apiHelper.setEndpoint(url + endpoint);
    console.log(chalk.green("Endpoint: " + apiURL))
})

// This is used to validate the status codes 200, 400, 403 etc
Then('I should receive a {int} status code', async function (expectedStatusCode: number) {
    //const response = await apiHelper.getResponse();
    console.log(chalk.green("StatusCode: " + this.response.status))
    expect(expectedStatusCode).to.equal(this.response.status);
});

// This is used for POST. PATCH, PUT. Get has separate method
When('I send a {string} request', async function (method) {
    this.response = await apiHelper.postRequest(method, this.requestPayload);
 //   console.log(chalk.green(JSON.stringify(this.response.data)))
})


// // This is used for POST. PATCH, PUT with any extra Headers. payload and Parameter is coming from separate json. Get has separate method
// When('I send a {string} request with Header and parameter', async function (method, dataTable?) {
//     this.response = await apiHelper.postRequestWithHeaderAndParameter(method, this.requestPayload, this.params, dataTable);
//     console.log(chalk.green(JSON.stringify(this.response.data)))
// })

// This is used for POST. PATCH, PUT with any extra Headers. Get has separate method
When('I send a {string} request with Header and parameter {string}', async function (method, parameter?, dataTable?) {
    if (this.params === undefined) {
        this.response = await apiHelper.postRequestWithHeaderAndParameter(method, this.requestPayload, parameter, dataTable);
    }
    else {
        this.response = await apiHelper.postRequestWithHeaderAndParameter(method, this.requestPayload, this.params + parameter, dataTable);
    }
   // console.log(chalk.green(JSON.stringify(this.response.data)))
})

// This is used for Get and delete and with its headers
When('I send {string} request with Header and parameter {string}', async function (method, parameter?, dataTable?) {
    this.response = await apiHelper.getRequestWithHeader(method, parameter, dataTable);
  //  console.log(chalk.green(JSON.stringify(this.response.data)))
})

// This is used for Get and delete with out headers
When('I send a {string} request with parameter {string}', async function (method, parameter: string) {
    if (this.params === undefined) {
        this.response = await apiHelper.getRequest(method, parameter);
    }
    else {
        this.response = await apiHelper.getRequest(method, this.params + parameter);
    }
    //console.log(chalk.green(JSON.stringify(this.response.data)))
})

// This will check if the response is empty or string or array or undefined etc
Then('the response should be empty {string}', async function (checkResponse: string) {
    //let response = await apiHelper.getResponse();
    await apiHelper.genericResponseValidation(checkResponse, this.response.data)
    //console.log(chalk.green(response.data))
});

//This will save the response to JSON file when response and key is provided
Then('I save the response {string} locally {string}', async function (property, fileName) {
    await storeResponse(property, fileName, this.response.data);
})

// This is used to validate response as mentioned below example
Then('I check response has property', async function (datatable) {
    await apiHelper.validateResponse(datatable)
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
})

// This is used to get and set the payload for request from JSON
Given('I set {string} data as request from {string} json file', async function (payload: string, fileName: string) {
    this.requestPayload = await apiHelper.getRequestPayload(fileName, payload)
})

Given('I set {string} parameter from {string} json file', async function (payload: string, fileName: string) {
    this.params = await apiHelper.getRequestPayload(fileName, payload)
    console.log(`${JSON.stringify(this.params)}`)
})