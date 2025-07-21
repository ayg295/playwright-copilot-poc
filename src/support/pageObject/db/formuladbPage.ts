import { executeQuery } from "../../commands/dbHelper";

export default class Formuladb {

    async validateFormulaId(formulaId) {
        const query = "SELECT * FROM FORMULA WHERE FORMULA_ID = :formulaId";
        const params = { formulaId };
        const result = await executeQuery(query, params);
        //console.log(chalk.green('Query Result:', result);
        return result;
    }
}