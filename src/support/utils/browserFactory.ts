import { LaunchOptions, chromium, firefox, webkit } from "@playwright/test";

const options: LaunchOptions = {
    headless: process.env.HEADLESS === 'true',
    downloadsPath: 'downloads',
}
// Launches a browser instance based on the BROWSER environment variable.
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

// Returns the mobile device options based on the MOBILE environment variable.
export const getMobileDeviceOptions = () => {
    //if (!device) device = 'iPhone 12';
    const device = process.env.MOBILE || "iPhone 12";
    const normalized = device.replace(/\s+/g, '').toLowerCase();
    //console.log(normalized)
    switch (normalized) {
        case 'iphone12':
            return ['iPhone 12'];;
        case 'iphone14pro':
            return ['iPhone 14 Pro'];;
        case 'pixel5':
            return ['Pixel 5'];;
        case 'pixel8':
            return ['Pixel 8'];;
        case 'galaxys20ultra':
            return ['Galaxy S20 Ultra'];;
        default:
            throw new Error('Unsupported device type: ' + device);
    }

};