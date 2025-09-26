import { expect } from "chai";
import chalk from "chalk";

import oracledb from "oracledb";

export async function connectToDB() {
        const connection = await oracledb.getConnection({
            user: process.env.db_user,
            password: process.env.db_password,
            connectString: process.env.db_connectString,
        });
        //console.log(chalk.green("Connection successful!");
        return connection;
}

export async function executeQuery(query, params) {
    const connection = await connectToDB();
    try {
        const result = await connection.execute(query, params);
        return result;
    } catch (err) {
       console.error(chalk.red("Query execution error:", err.message));
        throw err;
    } finally {
        if (connection) {
            await connection.close();
            //console.log(chalk.green("Connection closed successful!");
        }
    }
}

export async function dbFindIndex(result_data, column_name, id) {
    // Validate result structure
    expect(result_data, 'Expected database result to not be undefined').to.exist;
    expect(result_data.rows, 'Expected database result to contain rows').to.be.an('array').and.to.be.not.empty;
    expect(result_data.metaData, 'Expected database result to contain columns').to.be.an('array');

    // Find the index of the _id column ex: formula_id and Panel_id
    const idIndex = result_data.metaData.findIndex((col) => col.name === `${column_name}`);
    expect(idIndex, `${column_name} column not found in database result`).to.be.greaterThan(-1);

    // Validate each row to match with the search id
    const matchingRows = result_data.rows.filter((row) => row[idIndex] === id)
    //console.log(chalk.green('Matching rows:', matchingRows);
    // grab the result row match and comparing exact id eq id (extra expect step)
    expect(matchingRows[0][0], `No matching rows found for ${column_name} = ${id}`).to.be.eq(id)
    console.log(chalk.green(`Record ID from DB: ${matchingRows[0][0]} matches with ${column_name} = ${id}`));

    // Assert at least one match (Above match line is doing the same expect but this is just checking if you have any row or not)
    expect(matchingRows.length, `No matching rows found for ${column_name} = ${id}`).to.be.greaterThan(0);
}

