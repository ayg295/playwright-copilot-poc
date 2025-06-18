export { };

declare global {
    namespace NodeJS {
        interface ProcessEnv {
            BROWSER: "chrome" | "firefox" | "webkit" | "msedge",
            ENV: "dev" | "qa",
            BASEURL: string,
            HEADLESS: "true" | "false",
        }
    }
}