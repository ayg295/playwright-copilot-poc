import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { createHtmlReport } from 'axe-html-reporter';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { exec } from 'child_process';

const REPORT_DIR = 'test-report';

/** Ensures report directory exists. */
function ensureReportDir(): void {
    if (!fs.existsSync(REPORT_DIR)) {
        fs.mkdirSync(REPORT_DIR, { recursive: true });
    }
}

/**
 * AccessibilityHelper - Playwright accessibility testing utility
 * 
 * Provides methods for running axe-core accessibility scans and generating reports.
 * 
 * @example
 * const a11y = new AccessibilityHelper(page);
 * const violations = await a11y.scanAndSave('dashboard');
 */
export default class AccessibilityHelper {
    constructor(private page: Page) {}

    /**
     * Runs accessibility scan and returns full results.
     * @returns Axe scan results including violations, passes, and metadata
     */
    async runScan() {
        return new AxeBuilder({ page: this.page }).analyze();
    }

    /**
     * Saves violations to a JSON file.
     * @param reportName - Name for the report file (without extension)
     * @param violations - Array of accessibility violations
     */
    saveViolationsToFile(reportName: string, violations: any[]): void {
        ensureReportDir();
        const filePath = path.join(REPORT_DIR, `${reportName}.json`);
        fs.writeFileSync(filePath, JSON.stringify(violations, null, 2));
        console.log('[AUT]', `Accessibility violations saved to ${filePath}`);
    }

    /**
     * Generates an HTML report from accessibility scan results.
     * @param reportName - Name for the report file (without extension)
     * @param results - Full axe scan results object
     */
    generateHtmlReport(reportName: string, results: any): void {
        ensureReportDir();
        createHtmlReport({
            results,
            options: {
                outputDir: REPORT_DIR,
                reportFileName: `${reportName}.html`,
                projectKey: 'Playwright-A11y',
            },
        });
        console.log('[AUT]', `Report generated: ${REPORT_DIR}/${reportName}.html`);
    }

    /**
     * Runs scan, saves violations to JSON, and logs results.
     * @param reportName - Name for the report file (without extension)
     * @returns Array of accessibility violations
     * 
     * @example
     * const violations = await a11y.scanAndSave('login-page');
     * expect(violations).toHaveLength(0);
     */
    async scanAndSave(reportName: string): Promise<any[]> {
        const results = await this.runScan();
        const { violations } = results;

        this.saveViolationsToFile(reportName, violations);

        if (violations.length > 0) {
            console.log('[AUT]', `Found ${violations.length} accessibility violations`);
        } else {
            console.log('[AUT]', `No accessibility issues found for ${reportName}`);
        }

        return violations;
    }

    /**
     * Runs Google Lighthouse audit and saves HTML report.
     * @param url - URL to audit
     * @param outputPath - Full path for the output HTML file
     */
    async runLighthouse(url: string, outputPath: string): Promise<void> {
        const execPromise = promisify(exec);
        try {
            const { stdout, stderr } = await execPromise(
                `lighthouse ${url} --output html --output-path ${outputPath}`
            );
            if (stdout) console.log(stdout);
            if (stderr) console.error(stderr);
        } catch (error) {
            console.error('[AUT]', 'Error running Lighthouse:', error);
            throw error;
        }
    }
}