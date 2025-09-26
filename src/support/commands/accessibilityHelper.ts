import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { createHtmlReport } from 'axe-html-reporter';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { exec } from 'child_process';

export default class AccessibilityHelper {
    constructor(private page: Page) { }

    async scanAndSave(report_name) {
        const results = await new AxeBuilder({ page: this.page }).analyze();
        if (!fs.existsSync('test-results')) {
            fs.mkdirSync('test-results');
        }
        const filePath = path.join('test-results', `${report_name}.json`);
        fs.writeFileSync(filePath, JSON.stringify(results.violations, null, 2));
        if (results.violations.length > 0) {
           console.log('[AUT]',`Accessibility violations found. Report saved to ${filePath}`);
        } else {
            console.log('[AUT]',`No accessibility issues found for ${report_name}`);
        }
        return results.violations;
    }

    async generateA11yHtmlReport(report_name) {
        const rawData = fs.readFileSync(`test-results/${report_name}.json`, 'utf-8');
        const violations = JSON.parse(rawData);
        const reportPath = path.join('test-results', `${report_name}.html`);
        createHtmlReport({
            results: { violations },
            options: {
                outputDir: 'test-results',
                reportFileName: `${report_name}.html`,
                projectKey: 'Playwright-A11y',
            },
        });
        console.log('[AUT]',`Report generated ${reportPath}`);
    }

    async runLighthouse(url, output_path: string) {
        const execPromise = promisify(exec);

        try {
            const { stdout, stderr } = await execPromise(
                `lighthouse ${url} --output html --output-path ${output_path}` // FIXED
            );
            console.log(stdout);
            console.error(stderr);
        } catch (err) {
            console.error('Error running Lighthouse:', err);
        }
    }
}