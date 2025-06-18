import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const args = process.argv;
const tagIndex = args.findIndex((arg) => arg.startsWith("@"));
const tagName = tagIndex !== -1 ? args[tagIndex].replace("@", "") : "general";
const reportFilename = `${tagName}report`; // Capture the tag from CLI

export function generateAllureReport() {
    // Define paths for Allure results and reports
    const allureResultsDir = path.resolve("test-results", "allure-results");
    const allureReportDir = path.resolve("test-results", "allure-report");

    // Ensure the results directory exists
    if (!fs.existsSync(allureResultsDir)) {
        console.error(`Allure results directory does not exist: ${allureResultsDir}`);
        process.exit(1);
    }

    // Generate the Allure report using allure-commandline
    try {
        console.log("Generating Allure report...");
        execSync(`allure generate ${allureResultsDir} -o ${allureReportDir} --clean --single-file`, { stdio: "inherit" });
        console.log(`Allure report generated successfully at: ${allureReportDir}`);

        // Rename index.html to tag.html
        const indexPath = path.join(allureReportDir, "index.html");
        const tagPath = path.join(allureReportDir, `${reportFilename}.html`);

        if (fs.existsSync(indexPath)) {
            fs.renameSync(indexPath, tagPath);
            console.log(`Renamed index.html to ${reportFilename}.html at: ${allureReportDir}`);
        } else {
            console.error(`index.html not found in: ${allureReportDir}`);
        }
    } catch (error) {
        console.error("Failed to generate Allure report:", error);
        process.exit(1);
    }
}
