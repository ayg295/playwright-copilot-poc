import { LaunchOptions, chromium, firefox, webkit } from "@playwright/test";

const options: LaunchOptions = {
    headless: process.env.HEADLESS === 'true',
    //downloadsPath: 'downloads',
}
export const invokeBrowser = () => {
    const browserType = process.env.BROWSER || "chrome";
    switch (browserType) {
        case "chrome":
            return chromium.launch(options);
        case "firefox":
            return firefox.launch(options);
        case "webkit":
            return webkit.launch(options);
        case "msedge":
            return chromium.launch({ ...options, channel: 'msedge' });
        default:
            throw new Error("Please set the proper browser!")
    }

}  