import { Given, When, Then } from '@cucumber/cucumber';
import { tokenPage, apiHelper } from "../../../support/commands/getPages";
import chalk from 'chalk';
const { expect } = require('chai');

// This is used to generate token by clientId scope grant type etc
When('I Generate Token and store locally {string}', async function (fileName, data) {
    this.response = await apiHelper.generateToken(data, fileName);
    //console.log(chalk.green('Access Token: ' + response)
})

//Get and Delete call using token
When('I send a {string} request using Token', async function (method) {
    this.response = await tokenPage.getRequestWithToken(method);
    // console.log(chalk.green(JSON.stringify(this.response.data))
});

//Get and set token ENV when '' is given or when file name is provided get and set token from JSON
Given('I set token from {string} file and property {string}', async function (tokenFileName, propertyKey) {
    if (tokenFileName === '') {
        await tokenPage.getTokenFromENV(propertyKey)
    } else {
        this.accessToken = await tokenPage.getToken(tokenFileName, propertyKey);
    }
    //console.log(chalk.green(this.accessToken)
})

//Get using token and headers
When('I send a {string} request with parameter {string} and header', async function (method, parameter: string, dataTable?) {
    this.response = await tokenPage.getRequestWithTokenAndHeader(method, parameter, dataTable);
    // console.log(chalk.green(JSON.stringify(this.response.data)))
})

//POST PATCH PUT using token and request from JSON
When('I send a {string} request with token', async function (method) {
    this.response = await tokenPage.requestWithToken(method, this.requestPayload);
    console.log(chalk.green('Response: ' + this.response.data))
})

//POST PATCH PUT using token and request from JSON
When('I send a {string} request with token and Headers', async function (method, parameter: string, dataTable?) {
   this.response = await tokenPage.requestWithTokenAndHeader(method, this.requestPayload, parameter, dataTable);
   console.log(chalk.green('Response: ' + this.response.data))
})

// // This is used to get and set the payload for request from JSON
// Given('I set {string} data as request from {string} json file', async function (payload: string, fileName: string) {
//     this.requestPayload = await apiHelper.getRequestPayload(fileName, payload)
// })

//Use to validate status code
Then('I should receive a {string} status code', async function (expectedStatusCode: string) {
    //const response = await posgbsPage.getResponse();
    console.log(chalk.green("StatusCode: " + this.response.status))
    expect(this.response.status).to.equal(parseInt(expectedStatusCode));
})