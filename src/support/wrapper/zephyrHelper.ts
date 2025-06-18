import axios from 'axios';
import * as fs from 'fs-extra';
import { readJson, storeResponse } from './JsonHelper';
import { apiHelper, tokenPage } from '../pages/basePage';
import { Page } from '@playwright/test';
import chalk from 'chalk';

export default class ZephyrToken {
    testExecutionId: any;
    endpoint: any
    token: any;
    constructor(private page: Page) { }

    async setUpTestCycle() {
        const supportedEnv = ['qa', 'dev', 'prod'];
        const environmentFromProps = process.env.ENVIRONMENT;
        if (!environmentFromProps || !supportedEnv.includes(environmentFromProps.trim().toUpperCase())) {
            throw new Error(`Invalid environment '${environmentFromProps}' set from Properties. No tests will execute`);
        }
        console.log(chalk.green('ENVIRONMENT SET FROM PROPERTIES:', environmentFromProps));
        //console.log(process.env.ZephyrToken)

        if (process.env.UPDATE_ZEPHYR?.toLowerCase() === 'yes') {
            const url: any = process.env.zephyrCreateTestCycleURL;
            let ZEPHYR_PROJECT_KEY = process.env.Key as string;
            const date = new Date().toISOString();
            const nextDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
            const payloadPath = `${process.cwd()}/zephyrpayloads/CreateTestCycle.json`;
            let testCyclePayload = await fs.readFile(payloadPath, 'utf-8');
            testCyclePayload = testCyclePayload
                .replace('PROJECT_KEY', ZEPHYR_PROJECT_KEY)
                .replace('NAME', `Automation Test Run_${date}`)
                .replace('DESCRIPTION', `Automated Test Execution Run on ${date}`)
                .replace('PLANNED_START_DATE', date)
                .replace('PLANNED_END_DATE', nextDate)
                .replace('OWNER_ID', process.env.ownerId as string)
                .replace('FOLDER_ID', process.env.zephyrRegressionFolderId as string);

            const response = await axios.post(url, JSON.parse(testCyclePayload), {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${process.env.ZephyrToken}`,
                },
            });
            process.env.TEST_CYCLE_KEY = response.data.key;
        }
    }

    async JiraData(jiraId: string) {
        return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
            Reflect.defineMetadata('jiraId', jiraId, target, propertyKey);
        };
    }
    async zephyrTestResult(tags, status: string, scenarioName: string, executionTime: number, scenarioSteps: string[]) {
        const jiraTags = tags.filter((tag: string) => tag.startsWith('@JIRA'));
        if (!jiraTags || jiraTags.length === 0) {
            console.warn('No Jira IDs found for this scenario.');
            return;
        }
        //console.log(process.env.ZephyrToken)
        const testCaseKeys = jiraTags.map(tag => tag.substring(5)); // Remove the '@JIRA' prefix
        if (process.env.updateZephyr?.toLowerCase() === 'yes') {
            let payload = await readJson('zephyr/testExecution', 'testExecution');
            for (const testCaseKey of testCaseKeys) {
                // Modify the object
                payload.projectKey = process.env.Key;
                payload.statusName = status;
                payload.testCaseKey = testCaseKey;
                payload.executionTime = executionTime;
                await storeResponse('testExecution', 'zephyr/testExecution', payload);
                this.endpoint = apiHelper.setEndpoint(process.env.zephyrCreateExecutionURL);
                let data = await apiHelper.getRequestPayload('zephyr/testExecution', 'testExecution');
                this.token = await tokenPage.getTokenFromENV('ZephyrToken')
                const response = await tokenPage.requestWithToken('post', data);
                console.log(response.id + response)
                if (response && response.id) {
                    this.testExecutionId = response.id;
                } else {
                    throw new Error('Invalid testExecutionId received from API response.');
                }
            }
        }

        // WIP // Add scenario steps to execution WIP
        // const formattedSteps = await this.addStepsFromGherkin(scenarioSteps);
        // for (const step of formattedSteps) {
        //     try {
        //         const response = await axios.post(`${this.endpoint}/${this.testExecutionId}/steps`,
        //             {
        //                 description: step,
        //                 status: status.toUpperCase(),
        //             },
        //             {
        //                 headers: {
        //                     Authorization: `Bearer ${this.token}`,
        //                     'Content-Type': 'application/json',
        //                 },
        //             }
        //         );
        //         console.log(chalk.green(`Added Step: ${step}`));
        //         console.log(chalk.blue('Response:', response.data));
        //     } catch (error) {
        //         console.error(chalk.red(`Failed to add step: ${step}`));
        //         console.error(chalk.red('Error:', error.response?.data || error.message));
        //     }
        // }
    }

    async addStepsFromGherkin(gherkinSteps: string[]) {
        const formattedSteps = gherkinSteps.map((step, index) => `Step ${index + 1}: ${step}`);
        console.log(chalk.blue('Formatted Gherkin Steps:', formattedSteps));
        return formattedSteps;
    }
}