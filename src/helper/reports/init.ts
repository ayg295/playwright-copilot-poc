import chalk from "chalk";
const fs = require("fs-extra");

try {
    fs.ensureDir("test-results", "downloads")
    fs.emptyDir("test-results");
    fs.emptyDir("downloads");
    fs.ensureDir('test-results/allure-results');
    fs.emptyDir('test-results/allure-results');
} catch (error) {
    console.error(chalk.red("Folder not created! " + error));
}

// // Ensure the download folder exists
// if (!fs.existsSync(downloadPath)) {
//     fs.mkdirSync(downloadPath, { recursive: true });
// }
