export { };

declare global {
    namespace NodeJS {
        interface ProcessEnv {
            MODE: "desktop" | "mobile",
            BROWSER: "chrome" | "firefox" | "webkit" | "msedge",
            MOBILE: "iphone12" | "iphone14pro" | "pixel5" | "pixel8" | "galaxys20ultra",
            ENV: "dev" | "qa",
            BASEURL: string,
            HEADLESS: "true" | "false",
        }
    }
}