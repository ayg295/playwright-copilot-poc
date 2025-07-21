import chalk from "chalk";
import fs from "fs-extra";

try {
    // Ensure the "test-results" directory exists, creating it if necessary
    fs.ensureDirSync("test-results");

    // Ensure the "downloads" directory exists, creating it if necessary
    fs.ensureDirSync("downloads");

    // Clear the contents of the "test-results" directory
    fs.emptyDirSync("test-results");

    // Clear the contents of the "downloads" directory
    fs.emptyDirSync("downloads");

    // Ensure the "test-results/allure-results" directory exists, creating it if necessary
    fs.ensureDirSync('test-results/allure-results');

    // Clear the contents of the "test-results/allure-results" directory
    fs.emptyDirSync('test-results/allure-results');
} catch (error) {
    // Log an error message if folder creation or clearing fails
    console.error(chalk.red("Folder not created! " + error));
}



// // Ensure the download folder exists
// if (!fs.existsSync(downloadPath) {
//     fs.mkdirSync(downloadPath, { recursive: true });
// }
