import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';
//import glob from 'glob';
import chalk from 'chalk';
import { getEnv } from '../utils/env';

// Waits for a file to exist and be non-empty (size > 10 bytes)
async function waitForFileStable(filePath: string, retries = 20, delayMs = 1000): Promise<boolean> {
    let lastSize = -1;
    for (let i = 0; i < retries; i++) {
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            if (stats.size > 0) {
                if (stats.size === lastSize) {
                    return true; // File size hasn't changed, assume it's stable
                }
                lastSize = stats.size;
            }
        }
        await new Promise(res => setTimeout(res, delayMs));
    }
    return false;
}

// Main function to upload the test report to Zephyr
export async function uploadReport(reportPath: string) {
    getEnv(); // Load environment variables or configurations

    // Read required environment variables
    const baseUrl = process.env.ZEPHYR_AUTOMATION_URL;
    const token = process.env.ZEPHYR_API_TOKEN;
    const projectKey = process.env.Key || 'GCP';
    const folderId = process.env.TEST_CYCLE_FOLDER_ID;
    let environment = (process.env.ENV || 'qa').toUpperCase();
    if (/\.local$/i.test(environment)) {
        environment = environment.replace(/\.local$/i, '');
    }
    const assignedTo = process.env.jiraUserName;
    const executedBy = process.env.jiraUserName;

    // Validate required variables
    if (!assignedTo || !executedBy) {
        throw new Error('Missing JIRA_USER_NAME or ASSIGNEE in environment.');
    }

    if (!token) {
        throw new Error('Missing ZEPHYR_API_TOKEN.');
    }

    // Wait for the report file to be ready
    const ready = await waitForFileStable(reportPath);
    if (!ready) {
        console.warn(`Report file missing, empty, or not stable: ${reportPath}`);
    }

    // Zip the report
    const zipPath = path.resolve('test-results', path.basename(reportPath, '.json') + '.zip');
    const zip = new AdmZip();
    zip.addLocalFile(reportPath);
    zip.writeZip(zipPath);

    // Wait for the zip file to be ready
    const readyZip = await waitForFileStable(zipPath);
    if (!readyZip) {
        console.warn(`Report file missing, empty, or not stable: ${zipPath}`);
    }

    // Prepare test cycle metadata
    let reportName = path.basename(reportPath, '.json').replace(/report/i, '').trim();
    const testCycleName = `Paint Mixer Pro - Regression Run - ${(reportName).toUpperCase()} - ${environment} - ${new Date().toLocaleString()}`;
    const testCycle = {
        name: testCycleName,
        description: testCycleName,
        folderId,
        statusName: 'Approved'
    };
    
    // Prepare form data for upload
    const form = new FormData();
    form.append('file', fs.createReadStream(zipPath));
    form.append('testCycle', JSON.stringify(testCycle), {
        contentType: 'application/json',
    });

    const uploadUrl = `${baseUrl}?projectKey=${projectKey}&autoCreateTestCases=true`;

    // Upload the zipped report and test cycle metadata
    const response = await axios.post(uploadUrl, form, {
        headers: {
            Authorization: `Bearer ${token}`,
            ...form.getHeaders(),
        },
        maxBodyLength: Infinity,
    });

    // Parse response and extract test cycle key
    const resData = response.data;
    console.log('Uploaded Cucumber JSON to Zephyr...');
    console.log(chalk`Test Cycle Key for ${reportName}: {green ${resData.testCycle?.key}}`);
}
