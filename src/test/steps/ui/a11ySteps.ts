import { After } from "../../../support/utils/fixtures";
import type { TestInfo } from '@playwright/test';

const toReportName = (testInfo: TestInfo): string => {
    // In this Playwright version, titlePath is an array property on TestInfo.
    const rawName = `${testInfo.project.name}-${testInfo.titlePath.join('-')}`;
    const sanitized = rawName
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '');

    return sanitized.slice(0, 180) || 'a11y-report';
};

After({ name: 'Auto a11y scan for tagged scenarios', tags: '@a11y' }, async function ({ axePage, $testInfo }) {
    const reportName = toReportName($testInfo);
    const violations = await axePage.scanAndSave(reportName);

    await $testInfo.attach('a11y-violations', {
        body: JSON.stringify(violations, null, 2),
        contentType: 'application/json',
    });

    if (process.env.A11Y_FAIL_ON_VIOLATIONS === 'true' && violations.length > 0) {
        throw new Error(`[A11Y] Found ${violations.length} accessibility violations. Report: test-report/a11y/${reportName}.json`);
    }
});
