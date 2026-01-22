// import chalk from 'chalk';
// import { Given, Then, When } from '../../../support/utils/fixtures';
// import { readJson } from '../../../support/commands/JsonHelper';
// import apiHelper from '../../../support/commands/apiHelper';

// let get_payload

// const { expect } = require('chai');

// When('I send a get request using with query params {string} {string}', async function ({ apiHelper }, filename, params) {
//     let parameters = await readJson(filename, params);

//     let parameter = Object.values(parameters).join('&');
//     this.response = await apiHelper.getRequest("get", parameter);
//     console.log(chalk.green(JSON.stringify(this.response.data)))
//     get_payload = this.response.data[0]
// })

// Then('I verify the response is same as request body from {string} {string} and key {string}', async function ({ apiHelper }, filename, params, key) {
//     let parameters = await readJson(filename, params);
//     let expected_data = parameters[key]
//     expect(expected_data[0]).to.deep.equal(this.response.data[0])
// })


// Then('I verify the response contains {string} {string} and key {string}', async function (filename, params, key) {
//     let parameters = await readJson(filename, params);
//     let expected_data = parameters[key]
//     let actual_result = this.response.data[0]
//     Object.entries(expected_data).forEach((key, value) => {
//         expect(actual_result.key == value)
//     })
// })

// Given('I send a {string} request for {string} and {string} with {string} and {string}', async function (method, filename, payload, key, params) {
//     let data = await readJson(filename, payload)
//     if (!!key) {
//         data[key] = get_payload[key]
//     }
//     let parameters = await readJson(filename, params);

//     let parameter = Object.entries(parameters).map(([key, value]) => key + "=" + value)
//         .join('&');
//     this.response = await apiHelper.requestDirectPayload(method, data, parameter);
//     console.log(chalk.green(JSON.stringify(this.response.data)))
// })


// Then('I send a {string} request with parameter {string} {string} with {string}', async function (method, filename, params, key) {
//     let parameters = await readJson(filename, params);
//     if (!!key) { parameters[key] = get_payload[key] }
//     let parameter = Object.entries(parameters).map(([key, value]) => key + "=" + value)
//         .join('&');
//     this.response = await apiHelper.getRequest(method, parameter)
//     console.log(chalk.green(JSON.stringify(this.response.data)))
// })

// Then('I send a {string} request for {string} and {string} with {string} as {string}', async function (method, filename, payload, key, value) {
//     let data = await readJson(filename, payload)
//     if (value == "null") { value = null }
//     updatePayloadKey(data, key, value)
//     this.response = await apiHelper.requestDirectPayload(method, data, "");
// })

// Then('Validate the {string} should be {string} for key {string}', async function (parentKey, errors, errorKey) {
//     let data = await this.response['data']
//     let exp_error = data[parentKey][errorKey]
//     let errors_arr = errors.split(',')
//     expect(exp_error).to.deep.equal(errors_arr)
// })

// Then('I veriy the response result count is {int}', async function (price_point_count) {
//     expect(price_point_count).to.deep.equal(this.response.data.length)
// })

// function updatePayloadKey(data, key, value) {
//     const keys = key.split('.');
//     let curr = data;

//     for (let i = 0; i < keys.length; i++) {
//         let key = keys[i]
//         const isArr = key.match(/(.*?)\[(\d+)\]/)
//         if (isArr) {
//             key = isArr[1]
//             const index = parseInt(isArr[2], 10)
//             if (!curr[key] || !Array.isArray(curr[key]) || !curr[key][index]) return
//             curr = curr[key][index]
//         }
//     }
//     curr[keys[keys.length - 1]] = value
// }

// When('I send a {string} request for {string} and {string} with query params {string} and append {string}', async function (method, filename, payload, queryParams, append) {
//     let params = await readJson(filename, queryParams)

//     let parameters = Object.values(params).join('&');
//     parameters = parameters + append;
//     this.response = await apiHelper.getRequest(method, parameters)
//     console.log(chalk.green(JSON.stringify(this.response.data)))
// })

// When('I send a {string} request for {string} and {string} with random value for keys {string} with headers {string}', async function (method, filename, payload_key, keys, header_key) {
//     let payload = await readJson(filename, payload_key)
//     //console.log(payload)
//     await keys.split(',').forEach(key => payload[key] = payload[key] + getRandomNumber())
//     let headers = await readJson(filename, header_key)

//     this.response = await apiHelper.requestDirectPayload(method, payload, "", headers);
//     console.log(chalk.green(JSON.stringify(this.response.data)))
//     get_payload = this.response.data
// })


// function getRandomNumber(limit = 1000) {
//     return Math.floor(Math.random() * limit)
// }

// Then('I verify the response should have {string} keys and value should not be empty', async function (keys: string) {
//     keys.split(',').forEach(key => {
//         expect(this.response.data[key]).to.exist.and.to.a('number');
//     })

// })

// Then('I send a {string} request for {string} and {string} headers {string} and update {string} in payload with {string} from the created batch', async function (method, filename, payload_key, header_key, key, response_data_key) {
//     let payload = await readJson(filename, payload_key)
//     payload[key] = get_payload[response_data_key]
//     let headers = await readJson(filename, header_key)

//     this.response = await apiHelper.requestDirectPayload(method, payload, "", headers);
//     console.log(chalk.green(JSON.stringify(this.response.data)))
//     get_payload = this.response.data
// })

