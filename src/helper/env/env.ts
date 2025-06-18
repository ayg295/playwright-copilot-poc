import chalk from 'chalk'
import * as dotenv from 'dotenv'

export const getEnv = () => {
    if (process.env.ENV) {
        dotenv.config({
            override: true,
            path: `src/helper/env/.env.${process.env.ENV}`
        })
    } else {
       console.error(chalk.red("NO ENV PASSED!"))
    }

}