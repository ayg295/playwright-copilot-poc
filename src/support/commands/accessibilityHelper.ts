import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import type { AxeResults, Result } from 'axe-core';
import { createHtmlReport } from 'axe-html-reporter';
import fs from 'fs';
import path from 'path';

const WCAG_21_TAGS = ['wcag21a', 'wcag21aa'] as const;
const REPORT_DIR = 'test-report/a11y';

export default class AccessibilityHelper {
    constructor(private readonly page: Page) { }

    private ensureReportDir(): void {
        if (!fs.existsSync(REPORT_DIR)) {
            fs.mkdirSync(REPORT_DIR, { recursive: true });
        }
    }

    /**
     * Runs the accessibility scan and returns the full results.
     * Use this as the main entry point for E2E accessibility checks.
     */
    async startFullScan(): Promise<AxeResults> {
        const results = await new AxeBuilder({ page: this.page })
            .withTags([...WCAG_21_TAGS])
            .analyze();
        return results;
    }

    /**
     * Runs accessibility scan with specific tags (e.g., WCAG 2.0 AA).
     */
    async scanWithTags(tags: string[]): Promise<AxeResults> {
        const results = await new AxeBuilder({ page: this.page })
            .withTags(tags)
            .analyze();
        return results;
    }

    /**
     * Saves the violations to a JSON file.
     */
    saveViolationsToFile(reportName: string, violations: Result[]): void {
        this.ensureReportDir();
        const filePath = path.join(REPORT_DIR, `${reportName}.json`);
        fs.writeFileSync(filePath, JSON.stringify(violations, null, 2));
        process.stdout.write(`[A11Y] Violations saved to ${filePath}\n`);
    }

    /**
     * Generates an HTML report from the accessibility scan results.
     */
    generateHtmlReport(reportName: string, results: AxeResults): void {
        this.ensureReportDir();
        try {
            createHtmlReport({
                results,
                options: {
                    outputDir: REPORT_DIR,
                    reportFileName: `${reportName}.html`,
                    projectKey: 'PaintIQ-A11y',
                },
            });
            process.stdout.write(`[A11Y] HTML report generated: ${REPORT_DIR}/${reportName}.html\n`);
        } catch (error) {
            process.stderr.write(`[A11Y] Error generating HTML report: ${error instanceof Error ? error.message : String(error)}\n`);
            throw error;
        }
    }

    /**
     * Convenience method: scan, save, and generate report in one call.
     */
    async scanAndSave(reportName: string): Promise<Result[]> {
        const results = await new AxeBuilder({ page: this.page })
            .withTags([...WCAG_21_TAGS])
            .analyze();

        this.saveViolationsToFile(reportName, results.violations);

        this.generateHtmlReport(reportName, results);
        
        if (results.violations.length > 0) {
            process.stdout.write(`[A11Y] Found ${results.violations.length} violations - report saved\n`);
        } else {
            process.stdout.write(`[A11Y] No violations found for ${reportName} - report saved\n`);
        }
        
        return results.violations;
    }
}