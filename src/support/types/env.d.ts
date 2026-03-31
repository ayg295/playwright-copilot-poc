export { };

declare global {
    namespace NodeJS {
        interface ProcessEnv {
            ENV: "dev" | "qa" | "prod",
            BASEURL: string,
            HEADLESS: "true" | "false",
            TEST_USER: string,
            // DEVICES: single browser, mobile, "all", or comma-separated (e.g., "chromium,firefox")
            DEVICES: "chromium" | "firefox" | "msedge" | "webkit" | "iphone12" | "pixel5" | "all" | string,
            WORKERS: 1 | 2 | 3 | 4 | number,
        }
    }
}