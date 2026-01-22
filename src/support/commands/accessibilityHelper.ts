import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { createHtmlReport } from 'axe-html-reporter';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { exec } from 'child_process';

export default class AccessibilityHelper {
    context: any;
    constructor(private page: Page) { }

    /**
     * Runs the accessibility scan and returns the violations.
     * Use this as the main entry point for E2E accessibility checks.
     */
    async startFullScan(reportName: string) {
        const results = await new AxeBuilder({ page: this.page }).analyze();
        return results;
    }

    /**
     * Saves the violations to a JSON file.
     * Can be called separately after running startScan.
     */
    async saveViolationsToFile(reportName: string, violations: any) {
        if (!fs.existsSync('test-report')) {
            fs.mkdirSync('test-report');
        }
        const filePath = path.join('test-report', `${reportName}.json`);
        fs.writeFileSync(filePath, JSON.stringify(violations, null, 2));
        console.log('[AUT]', `Accessibility violations saved to ${filePath}`);
    }

    /**
     * Generates an HTML report from the accessibility scan results.
     */
    async generateA11yHtmlReport(reportName, results: any) {
        try {
            const reportPath = path.join('test-report', `${reportName}.html`);
            createHtmlReport({
                results,
                options: {
                    outputDir: 'test-report',
                    reportFileName: `${reportName}.html`,
                    projectKey: 'Playwright-A11y',
                },
            });
            console.log('[AUT]', `Report generated ${reportPath}`);
        } catch (error) {
            console.error('[AUT]', 'Error generating accessibility HTML report:', error);
            throw error;
        }
    }


    async scanAndSave(reportName) {
        const results = await new AxeBuilder({ page: this.page }).analyze();
        if (!fs.existsSync('test-report')) {
            fs.mkdirSync('test-report');
        }
        const filePath = path.join('test-report', `${reportName}.json`);
        fs.writeFileSync(filePath, JSON.stringify(results.violations, null, 2));
        if (results.violations.length > 0) {
            console.log('[AUT]', `Accessibility violations found. Report saved to ${filePath}`);
        } else {
            console.log('[AUT]', `No accessibility issues found for ${reportName}`);
        }
        return results.violations;
    }
    async runLighthouse(url, outputPath: string) {
        const execPromise = promisify(exec);
        try {
            const { stdout, stderr } = await execPromise(
                `lighthouse ${url} --output html --output-path ${outputPath}` // FIXED
            );
            console.log(stdout);
            console.error(stderr);
        } catch (err) {
            console.error('Error running Lighthouse:', err);
        }
    }
}